const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
app.use(express.json());


mongoose
  .connect(process.env.MONGO_URL)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.error("Error connecting to MongoDB:", err);
  });


  const productSchema = new mongoose.Schema({

    productName: {
        type: String,
        required: true
    },

    productCode: {
        type: String,
        required: true,
        unique: true
    },

    supplierName: {
        type: String,
        required: true
    },

    category:{
        type:String
    },

    quantityInStock: {
        type: Number,
        min: 0
    },

    unitPrice: {
        type: Number,
        min: 1
    },

    reorderLevel: {
        type: Number,
        min: 1
    },

    status: {
        type: String,
        default: "Available"
    }

});

const Product = mongoose.model("Product", productSchema);



/* ---------------- SEARCH BY NAME ---------------- */

app.get("/products/search", async (req,res)=>{
    try{

        const name = req.query.name;

        const products = await Product.find({
            productName: {$regex:name,$options:"i"}
        });

        res.status(200).json(products);

    }catch(err){
        res.status(500).json({message:err.message});
    }
});

/* ---------------- FILTER BY CATEGORY ---------------- */

app.get("/products/category", async (req,res)=>{
    try{

        const cat = req.query.cat;

        const products = await Product.find({category:cat});

        res.status(200).json(products);

    }catch(err){
        res.status(500).json({message:err.message});
    }
});

/* ---------------- ADD PRODUCT ---------------- */

app.post("/products", async (req,res)=>{
    try{

        const product = new Product(req.body);
        await product.save();

        res.status(201).json(product);

    }catch(err){
        res.status(400).json({message:err.message});
    }
});

/* ---------------- GET ALL PRODUCTS ---------------- */

app.get("/products", async (req,res)=>{
    try{

        const products = await Product.find();
        res.status(200).json(products);

    }catch(err){
        res.status(500).json({message:err.message});
    }
});

/* ---------------- GET PRODUCT BY ID ---------------- */

app.get("/products/:id", async (req,res)=>{
    try{

        const product = await Product.findById(req.params.id);

        if(!product){
            return res.status(404).json({message:"Product not found"});
        }

        res.status(200).json(product);

    }catch(err){
        res.status(500).json({message:err.message});
    }
});

/* ---------------- UPDATE PRODUCT ---------------- */

app.put("/products/:id", async (req,res)=>{
    try{

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            {new:true}
        );

        if(!product){
            return res.status(404).json({message:"Product not found"});
        }

        res.status(200).json(product);

    }catch(err){
        res.status(400).json({message:err.message});
    }
});

/* ---------------- DELETE PRODUCT ---------------- */

app.delete("/products/:id", async (req,res)=>{
    try{

        const product = await Product.findByIdAndDelete(req.params.id);

        if(!product){
            return res.status(404).json({message:"Product not found"});
        }

        res.status(200).json({message:"Product deleted successfully"});

    }catch(err){
        res.status(500).json({message:err.message});
    }
});


/* ---------------- SERVER ---------------- */

app.listen(process.env.PORT || 5000, ()=>{
    console.log("Server running on port 5000");
});