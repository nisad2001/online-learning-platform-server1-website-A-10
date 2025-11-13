const express = require('express');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const  admin = require("firebase-admin");
require("dotenv").config()
const serviceAccount = require("./serviceKey.json");
const cors = require('cors');
const app = express();

const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());




admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});





const uri = `mongodb+srv://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@cluster0.takabqj.mongodb.net/?appName=Cluster0`;



const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});


const veryfyTocken = (req, res, next)=>{
  console.log("i am from middleware");
  next();
  
}

async function run() {
  try {
    
    await client.connect();


    const db = client.db('courses-db')
    const modelCollection = db.collection('courses')


    app.get('/all-courses', async(req, res)=>{
      const result = await modelCollection.find().toArray()
      res.send(result)
    })

    app.get(`/courses/:id`, async(req, res)=>{
      const {id} = req.params
      console.log(id);
      
      const result = await modelCollection.findOne({_id: new ObjectId(id)})

      res.send({
        success:true,
        result
      })
      
    })


    app.post('/courses', async(req, res)=>{
      const data = req.body
      const result = await modelCollection.insertOne(data)
      res.send({
        success:true,
        result
      })
    })


    app.put('/courses/:id',veryfyTocken, async(req, res)=>{
      const {id} = req.params
      const data = req.body
    
      
      const objectId = new ObjectId(id)

      const filter = {_id: objectId}
      const update = {
        $set: data
      }
      
      const result = await modelCollection.updateOne(filter, update)


      res.send({
        success: true,
        result
      })
    })

    app.delete(`/courses/:id`, async(req, res)=>{
      const {id} = req.params
      const objectId = new ObjectId(id)

      const filter = {_id: objectId}
      const result =  await modelCollection.deleteOne(filter)

      res.send({
        success:true,
        result
      })
    })

    app.get('/letest-courses', async(req, res)=>{

      const result =  await modelCollection.find().sort({createdAt: 'desc'}).limit(6).toArray()

      console.log(result);
      

      res.send(result)
    })

    app.get("/my-courses", async(req, res)=>{
      const email = req.query.email
      const result =  await modelCollection.find({createdBy: email}).toArray()


      res.send(result)
    })
    
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {

  }
}
run().catch(console.dir);



app.get('/', (req, res) => {
  res.send("Server is running fine, greatfully ");
});

app.listen(port, () => {
  console.log(` Server is running on http://localhost:${port}`);
});
