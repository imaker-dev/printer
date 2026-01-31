const express = require("express");
const cors = require("cors");
const net = require("net");

const app = express();
app.use(cors());
app.use(express.json());


const PRINTER_IP = "192.168.1.13";   
const PRINTER_PORT = 9100;          



function printToPrinter(data) {
  return new Promise((resolve, reject) => {
    const client = new net.Socket();

    client.connect(PRINTER_PORT, PRINTER_IP, () => {
      client.write(data);
      client.end(); 
    });

    client.on("error", reject);

   
    client.on("close", () => setTimeout(resolve, 300));
  });
}


app.get("/", (req, res) => {
  res.send("LAN Printer Agent Running");
});


app.post("/print", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "message required" });
    }

    const payload =
      "\x1B\x40" +                

      "\x1B\x61\x01" +             
      "\x1B\x45\x01" +             
      "IMaker\n" +
      "\x1B\x45\x00" +             
      "Smart POS Demo\n" +
      "-------------------------------\n" +

      "\x1B\x61\x00" +             
      "Bill No : 0001\n" +
      `Date    : ${new Date().toLocaleString()}\n` +
      "-------------------------------\n" +

      "Item            Qty   Price\n" +
      "-------------------------------\n" +

      message + "\n" +             

      "-------------------------------\n" +

      "\x1B\x61\x02" +            
      "Subtotal : 360\n" +
      "GST (5%) : 18\n" +

      "\x1B\x45\x01" +
      "TOTAL    : 378\n" +
      "\x1B\x45\x00\n\n" +

      
     "\x1B\x61\x01" +             // Center
  "Payment : CASH\n\n" +

  "Thank you for choosing IMaker \n" +
  "www.imaker.in\n\n\n" + 

      "\x1B\x64\x05" +             
      "\x1D\x56\x00";              

    await printToPrinter(payload);

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = 3005;

app.listen(PORT, () => {
  console.log(`Printer agent running on http://localhost:${PORT}`);
});
