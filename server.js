const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')

const server = express()

server.use(cors())
server.use(express.json())
server.use(express.urlencoded({ extended: true }));

server.use('/uploads/resume', express.static('uploads/resume'));

require('./src/routes/resume.routes')(server);

server.get("/", (req, res) => {
    res.send("Hello World");
});

mongoose.connect('mongodb://127.0.0.1:27017/practiceresume')
    .then(() => {
        server.listen(3000, () => console.log('server running,DB connected'))
    })