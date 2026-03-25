const express=require("express");
const router=express.Router();
const wrapAsync=require("../utils/wrapAsync.js");
const Listing=require("../models/listing.js");
const {isLoggedIn,isOwner,validateListing}=require("../middleware.js");
const listingController=require("../controllers/listing.js");

const multer=require('multer');
const{storage}=require("../cloudConfig.js");
const upload=multer({storage})


router
.route("/")
.get(wrapAsync(listingController.index))
.post(isLoggedIn,upload.single("listing[image]"),validateListing,wrapAsync(listingController.createListing));

// New route 
router.get("/new",isLoggedIn,listingController.renderNewForm)

router.route("/:id")
.get(wrapAsync(listingController.showListing))
.put(isLoggedIn,isOwner,upload.single("listing[image]"),validateListing,wrapAsync(listingController.updateListing))
.delete(isLoggedIn,isOwner,wrapAsync(listingController.destroyListing));

// Index Route
// router.get("/", wrapAsync(listingController.index));


// router.get("/test", async (req, res) => {
//     const sample = new Listing({
//         title: "Test Villa",
//         description: "Nice place",
//         location: "Pune",
//         price: 1000,
//         image: {
//             filename: "default",
//             url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e"
//         }
//     });

//     await sample.save();
//     res.send("Data added");
// });

// Show route 
// router.get("/:id",wrapAsync(listingController.showListing));

// Create Route
// router.post("/",isLoggedIn,validateListing,wrapAsync(listingController.createListing));

// Edit route

router.get("/:id/edit",isLoggedIn,isOwner,wrapAsync(listingController.renderEditForm));

// Update route
// router.put("/:id",isLoggedIn,isOwner,validateListing,wrapAsync(listingController.updateListing));

// Delete route
// router.delete("/:id",isLoggedIn,isOwner,wrapAsync(listingController.destroyListing));

module.exports=router;