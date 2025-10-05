function logger(req, res , next){
    let datetime = new Date().toISOString(); // current date and time ko string me convert kar rahe hain
    console.log(`[${datetime}] ${req.method} request to ${req.url}`); // method aur url ko print kar rahe hain
    next(); // next middleware ko call kar rahe hain
}



module.exports = logger; // logger function ko export kar rahe hain 