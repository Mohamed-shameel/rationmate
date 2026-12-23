const twilio = require('twilio');

// Lazy-initialize Twilio client so the server doesn't crash if
// Twilio env vars are missing in development.
let twilioClient = null;

function getTwilioClient() {
  if (!twilioClient) {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;

    if (!sid || !token) {
      throw new Error(
        'Twilio credentials missing. Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN in your .env file.'
      );
    }

    twilioClient = twilio(sid, token);
  }
  return twilioClient;
}

/**
 * Send an OTP SMS to an Indian phone number.
 * @param {string} phoneNumber - 10-digit Indian phone number (e.g. "9876543210")
 * @param {string} otp         - The OTP to send
 * @returns {Promise<string>}  - Twilio message SID
 */
async function sendOtpSms(phoneNumber, otp) {
  const client = getTwilioClient();
  const from = process.env.TWILIO_PHONE_NUMBER;

  if (!from) {
    throw new Error('Twilio phone number missing. Set TWILIO_PHONE_NUMBER in your environment variables.');
  }

  // Convert to E.164 format for Indian numbers
  const e164Number = `+91${phoneNumber}`;

  const message = await client.messages.create({
    body: `Your RationMate OTP is: ${otp}. Valid for 5 minutes. Do not share this with anyone.`,
    from,
    to: e164Number
  });

  return message.sid;
}

// Read-only startup diagnostic. Keep credentials, phone numbers and
// exact balances out of logs, including on Twilio API errors.
async function checkSmsConfiguration() {
  try {
    const client = getTwilioClient();
    const account = client.api.v2010.accounts(process.env.TWILIO_ACCOUNT_SID);
    const { status, type } = await account.fetch();
    console.log('Twilio account', status, type);
    const [balance, numbers] = await Promise.allSettled([
      account.balance.fetch(),
      client.incomingPhoneNumbers.list({
        phoneNumber: process.env.TWILIO_PHONE_NUMBER, limit: 1
      })
    ]);
    console.log('Twilio positive balance', balance.status === 'fulfilled'
      ? Number(balance.value.balance) > 0 : 'unknown');
    console.log('Twilio SMS sender available', numbers.status === 'fulfilled'
      ? Boolean(process.env.TWILIO_PHONE_NUMBER && numbers.value[0]?.capabilities?.sms)
      : 'unknown');
  } catch (error) {
    console.warn('Twilio account check failed', error.status, error.code);
  }
}

module.exports = { sendOtpSms, checkSmsConfiguration };
