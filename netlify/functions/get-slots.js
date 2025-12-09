const { google } = require('googleapis');

exports.handler = async (event, context) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };

  const { eventId, name, email } = JSON.parse(event.body);
  const { GOOGLE_PRIVATE_KEY, GOOGLE_CLIENT_EMAIL, GOOGLE_CALENDAR_ID } = process.env;

  const jwtClient = new google.auth.JWT(
    GOOGLE_CLIENT_EMAIL,
    null,
    GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    ['https://www.googleapis.com/auth/calendar']
  );

  const calendar = google.calendar({ version: 'v3', auth: jwtClient });

  try {
    await calendar.events.patch({
      calendarId: GOOGLE_CALENDAR_ID,
      eventId: eventId,
      resource: {
        summary: `BOOKED: ${name}`,
        description: `Student Email: ${email}`,
        attendees: [{ email: email }]
      },
    });

    return { statusCode: 200, headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ message: "Booked!" }) };
  } catch (error) {
    return { statusCode: 500, body: error.toString() };
  }
};