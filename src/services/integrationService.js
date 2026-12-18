const axios = require("axios");
const { Resend } = require("resend");

// ==================== WEATHER API ====================

const getWeather = async () => {
    const response = await axios.get(
        "https://api.open-meteo.com/v1/forecast",
        {
            params: {
                latitude: 33.5138,
                longitude: 36.2765,
                current: "temperature_2m,weather_code",
                timezone: "Asia/Damascus"
            },
            timeout: 5000
        }
    );

    return {
        city: "Damascus",
        temperature: response.data.current.temperature_2m,
        weatherCode: response.data.current.weather_code
    };
};

// ==================== EMAIL NOTIFICATION ====================

const sendUploadEmail = async (item) => {
    const resend = new Resend(process.env.RESEND_API_KEY);

    const { data, error } = await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL,
        to: process.env.NOTIFICATION_EMAIL,
        subject: "DropLive - New Media Uploaded",
        text: "A new media item has been uploaded.\n\n" +
            "Title: " + item.title + "\n" +
            "Description: " + (item.description || "") + "\n" +
            "Media URL: " + item.fileUrl + "\n\n" +
            "DropLive - Share. Connect. Stay Live."
    });

    if (error) {
        throw new Error(error.message);
    }

    return data;
};

// ==================== EXPORTS ====================

module.exports = {
    getWeather,
    sendUploadEmail
};