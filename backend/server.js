const express = require('express')
const dotenv = require('dotenv')
const cors = require('cors');
const axios = require('axios');
const multer  = require('multer')
const { MailtrapClient } = require("mailtrap");


dotenv.config()

//Variables
const port = process.env.EMAIL_PORT || 4800
const ENDPOINT = process.env.EMAIL_DOMAIN
const RECIPIENT = process.env.EMAIL_RECIPIENT
const SENDER = process.env.EMAIL_SENDER
const TEMPLATE = process.env.EMAIL_TEMPLATE
const TOKEN = process.env.EMAIL_TOKEN
const SANDBOX_ID = process.env.EMAIL_SANBOX_ID

//Setting up to receive files from FE
const storage = multer.memoryStorage()
const upload = multer({ storage })


const app = express()

app.use('/', express.json())
app.use(cors())
app.use(express.urlencoded({ extended: true }))

app.get(`/api`, (__, res) => {
    res.status(200).json({
        message: `API is running on port ${port}!`
    })
})

app.get(`/api/email-form`, (__, res) => {
    res.status(200).json({
        message: `/api/email-form is running`
    })
})

app.post(`/api/email-form`, upload.single('file'), async (req, res) => {
    let { pdfName, formData } = req.body
    //To get formData information
    formData = JSON.parse(formData)

    let base64pdf = req.file.buffer.toString('base64')

    const client = new MailtrapClient({
        token: TOKEN,
        sandbox: false,
        sandboxId: SANDBOX_ID,
    });

    const sender = {
        email: SENDER,
        name: "Mailtrap Test",
    };
    const recipients = [
        {
            email: RECIPIENT,
        }
    ];

    client
        .send({
            from: sender,
            to: recipients,
            template_uuid: TEMPLATE,
            template_variables: {
                "owner": {"first_name":"Test_Owner_First_name","last_name":"Test_Owner_Last_name"},
            },
            attachments: [
            {
                content: base64pdf, 
                filename: pdfName,
                type: req.file.mimetype
            }]

      })
      .then(console.log, console.error);
})

app.listen(port, () => {
    console.log(`Server on port ${port}`)
})
