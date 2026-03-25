if(process.env.NODE_ENV!="production"){
    require("dotenv").config();
}
// console.log(process.env.SECRET);

const express=require("express");
const app=express();
const mongoose=require("mongoose");
const path=require("path");
const methodOverride=require("method-override");
const ejsMate=require("ejs-mate");
const ExpressError=require("./utils/ExpressError.js");
const session=require("express-session");
const MongoStore = require("connect-mongo");
const flash=require("connect-flash");  
const passport=require("passport");
const LocalStrategy=require("passport-local");
const User=require("./models/user.js");
const Listing = require("./models/listing.js");

const listingRouter=require("./routes/listing.js");
const reviewRouter=require("./routes/review.js");
const userRouter=require("./routes/user.js");

mongoose.set("strictQuery", true);

// const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
const dbURL =process.env.ATLASDB_URL;


// const data = [
//     {
//         title: "Villa Goa",
//         description: "Nice stay",
//         location: "Goa",
//         price: 2000,
//         image: {
//             filename: "default",
//             url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e"
//         }
//     },
//     {
//         title: "Manali Cabin",
//         description: "Mountain view",
//         location: "Manali",
//         price: 1500,
//         image: {
//             filename: "default",
//             url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470"
//         }
//     }
// ];

main()
.then(() => {
    console.log("Connected to MongoDB");

    app.listen(8080, () => {
        console.log("Server is running on port 8080");
    });

})
.catch(err => {
    console.log("DB Error:", err);
});

async function main() {
    await mongoose.connect(dbURL);
}


app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true})); //to parse the form data and make it available in req.body
app.use(express.json()); //to parse the incoming JSON data and make it available in req.body
app.use(methodOverride("_method")); //to use HTTP verbs such as PUT or DELETE in places where the client doesn't support it.    
app.engine("ejs",ejsMate); //to use ejs-mate as the rendering engine for EJS templates, allowing for features like layouts and partials.
app.use(express.static(path.join(__dirname,"public"))); //to serve static files such as CSS, JavaScript, and images from the "public" directory.


const store = MongoStore.create({
    mongoUrl:dbURL,
    crypto: {
        secret:process.env.SECRET,
    },
    touchAfter:24*3600,
});

store.on("error", (err) => {
    console.log("ERROR in MONGO SESSION STORE", err);
});

const sessionOptions={
    store,
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now()+7*24*60*60*1000,
        maxAge:7*24*60*60*1000,
        httpOnly: true
    }
};

// app.get("/",(req,res)=>{
//     res.send("Hello World");
// });

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req,res,next)=>{
    res.locals.success=req.flash("success");
    res.locals.error=req.flash("error");
    res.locals.currUser=req.user;
    res.locals.mapToken = process.env.MAP_TOKEN;
    next();
});

// app.get("/demouser",async(req,res)=>{
//     let fakeUser=new User({
//         email:"student@gmail.com",
//         username:"delta-student"
//     });
//     let registeredUser= await User.register(fakeUser,"helloworld");
//     res.send(registeredUser);
// });
const randomImages = [
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b"
];

app.use("/listings",listingRouter);
app.use("/listings/:id/reviews",reviewRouter);
app.use("/",userRouter);
// Reviews

// app.get("/testListing", async (req, res) => {
//     let sampleListing = new Listing({
//         title: "My New Villa",
//         description: "By the beach",
//         price: 1200,
//         location: "Calangute, Goa",
//         country: "India",
//         image: {
//             filename: "listingimage",
//             url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=60"
//         }
//     });

//     await sampleListing.save();
//     console.log("Sample was saved");
//     res.send("Successful testing");
// });
app.all("*",(req,res,next)=>{
    next(new ExpressError("Page Not Found",404));
});

app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong" } = err;
    res.status(statusCode).render("error.ejs", { message });
});
