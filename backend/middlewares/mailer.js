const nodemailer = require('nodemailer');

 const transporter = nodemailer.createTransport({
    service : 'gmail',
    auth:{
        user: 'sumitnodetest@gmail.com',
        pass :'jhhtgjayrpetqyyf'
    }


 });


 const sendMail = async (to, subject, text) => {
    try {
      const info = await transporter.sendMail({
        from: '"Student API" <sumitnodetest@gmail.com>',
        to,
        subject,
        text,
      });
      console.log("Mail sent: ", info.messageId);
    } catch (err) {
      console.error("Mail error: ", err);
    }
  };
  
  module.exports = sendMail;