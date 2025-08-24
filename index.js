const qrcode = require('qrcode-terminal');
const { Client, LocalAuth } = require('whatsapp-web.js');
const fs = require('fs');
const whatsapp = new Client({
  authStrategy: new LocalAuth()
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error.message);
});

const express = require('express')
const app = express()
app.use(express.json())
const port = 4000

// app.get('/', (req, res) => {
//   res.send('Hello World!')
// })

app.post('/wa', async (req, res) => {
  try {
    const { number, message } = req.body;
    if (!number || !message) {
      return res.status(400).send('Number and message are required');
    }
    await sendMessages(number, message);
    res.send('Message sent');
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).send('Failed to send message');
  }
});

app.listen(port, () => {
  console.log(`Whatsapp app listening on port ${port}`)
})

whatsapp.on('ready', () => {
  console.log('Client is ready!');
});

whatsapp.on('qr', qr => {
  try {
    qrcode.generate(qr, {
      small: true
    });
  } catch (error) {
    console.error('Error generating QR:', error);
  }
});

whatsapp.on('ready', () => {
  try {
    console.log('Client is ready!');
  } catch (error) {
    console.error('Error in ready handler:', error);
  }
});

// Event listener for successful authentication
whatsapp.on("authenticated", () => {
  try {
    console.log("Authentication was successful!");
  } catch (error) {
    console.error("Error in authenticated event:", error);
  }
});

// Event listener for authentication failure
whatsapp.on("auth_failure", (message) => {
  try {
    console.error("Authentication failed:", message);
  } catch (error) {
    console.error("Error in auth_failure event:", error);
  }
});

// Event listener when client gets disconnected
whatsapp.on("disconnected", (reason) => {
  console.warn("Client was disconnected. Reason:", reason);
  whatsapp.destroy();
  console.log("Client destroyed due to logout.");
  console.log("Logout detected, clearing session...");
  setTimeout(() => {
    try {
      fs.rmSync('.wwebjs_auth', { recursive: true, force: true });
      console.log("Session cleared, reinitializing...");
      whatsapp.initialize();
    } catch (error) {
      console.error('Error clearing session:', error.message);
    }
  }, 3000);
});

whatsapp.on('message', async message => {
  try {
    if (message.body === 'ping') {
      message.reply('pong');
    }
    console.log(message);
  } catch (error) {
    console.error('Error handling message:', error);
  }
});

//add senqd message function
async function sendMessages(numbers, message) {
  try {
    if (Array.isArray(numbers)) {
      for (const number of numbers) {
        await whatsapp.sendMessage(number, message);
      }
    } else {
      await whatsapp.sendMessage(numbers, message);
    }
  } catch (error) {
    console.error('Error in sendMessages:', error);
    throw error;
  }
}

// end whatsapp

whatsapp.initialize();