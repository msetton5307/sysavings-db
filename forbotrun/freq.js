const axios = require('axios');

const apiUrl = 'http://localhost:3001/api/botrun';

async function sendGetRequest() {
  try {
    console.log("-----------------")
    const response = await axios.get(apiUrl);
    setTimeout(sendGetRequest, 5000);
  } catch (error) {
    // Handle any errors that occurred during the request
    console.error('Error occurred:', error.message);

    setTimeout(sendGetRequest, 5000);
  }
}

// Start the initial request
sendGetRequest();
