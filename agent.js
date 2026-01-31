const axios = require("axios");
const net = require("net");

const SHOP_ID = "shop1";
const API_KEY = "supersecret123";

const CLOUD = "https://your-backend.onrender.com";

const PRINTER_IP = "192.168.1.13";
const PRINTER_PORT = 9100;

function print(data) {
  return new Promise((resolve, reject) => {
    const c = new net.Socket();
    c.connect(PRINTER_PORT, PRINTER_IP, () => {
      c.write(data);
      c.end();
    });
    c.on("error", reject);
    c.on("close", resolve);
  });
}

async function poll() {
  try {
    const res = await axios.get(`${CLOUD}/api/jobs/${SHOP_ID}`, {
      headers: { "x-api-key": API_KEY }
    });

    if (!res.data) return;

    const payload =
      "\x1B\x40" +
      res.data.message +
      "\x1B\x64\x05" +
      "\x1D\x56\x00";

    await print(payload);

    await axios.post(`${CLOUD}/api/jobs/${res.data._id}/done`, {}, {
      headers: { "x-api-key": API_KEY }
    });

    console.log("Printed:", res.data._id);

  } catch {}
}

setInterval(poll, 2000);