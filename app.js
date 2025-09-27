const express = require('express');
const axios = require('axios');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true })); // to parse form data
app.set('view engine', 'ejs');

// Routes
app.get('/', (req, res) => {
    res.render('index');
});

app.post('/check-uv', async (req, res) => {
    const { lat, lng } = req.body;

    try {
        const response = await axios.get(`https://api.openuv.io/api/v1/uv`, {
            params: { lat, lng },
            headers: { 'x-access-token': process.env.OPENUV_API_KEY }
        });

        const uv = response.data.result.uv;

        let advice = '';
        if (uv < 3) {
            advice = "Low UV. No sunscreen needed today.";
        } else if (uv < 6) {
            advice = "Moderate UV. Consider sunscreen.";
        } else if (uv < 8) {
            advice = "High UV. Apply sunscreen!";
        } else if (uv < 11) {
            advice = "Very High UV. Definitely use sunscreen!";
        } else {
            advice = "Extreme UV! Avoid going out or wear strong protection!";
        }

        res.render('result', { uv, advice, lat, lng });
    } catch (err) {
        console.error(err.message);
        res.send('Error fetching UV data. Please try again.');
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
