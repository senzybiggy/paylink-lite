const express = require("express")
const mongoose = require("mongoose")
const bodyParser = require("body-parser")
const cors = require("cors")

const app = express()

app.use(cors())
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))

// ✅ MongoDB connection
mongoose.connect("mongodb+srv://adeyemoseun118_db_user:aDqAvyJK44lpuTJu@cluster0.aa8gdmb.mongodb.net/paylink?retryWrites=true&w=majority")
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err))

// ✅ Schema
const linkSchema = new mongoose.Schema({
  name: String,
  amount: Number,
  status: {
    type: String,
    default: "pending"
  }
})

const Link = mongoose.model("Link", linkSchema)


// ✅ Create payment link
app.post("/create", async (req, res) => {
  const { name, amount } = req.body

  const link = await Link.create({ name, amount })

  res.json({
    message: "Link created",
    url: `http://localhost:3000/pay/${link._id}`,
    id: link._id
  })
})


// ✅ Payment page
app.get("/pay/:id", async (req, res) => {
  const link = await Link.findById(req.params.id)

  if (!link) return res.send("Invalid link")

  if (link.status === "paid") {
    return res.send(`
      <div style="text-align:center;margin-top:100px;font-family:sans-serif;">
        <h2>${link.name}</h2>
        <p>Amount: ₦${link.amount}</p>
        <p>Status: paid</p>

        <br/>

        <a href="/reset/${link._id}">
          <button>Reset Payment</button>
        </a>

        <br/><br/>

        <p>Change Amount (Test)</p>
        <a href="/edit/${link._id}/1000"><button>₦1000</button></a>
        <a href="/edit/${link._id}/2000"><button>₦2000</button></a>
        <a href="/edit/${link._id}/5000"><button>₦5000</button></a>
      </div>
    `)
  }

  res.send(`
    <div style="text-align:center;margin-top:100px;font-family:sans-serif;">
      <h2>${link.name}</h2>
      <p>Amount: ₦${link.amount}</p>

      <a href="/pay/${link._id}/complete">
        <button>Pay Now</button>
      </a>

      <br/><br/>

      <p>Change Amount (Test)</p>
      <a href="/edit/${link._id}/1000"><button>₦1000</button></a>
      <a href="/edit/${link._id}/2000"><button>₦2000</button></a>
      <a href="/edit/${link._id}/5000"><button>₦5000</button></a>
    </div>
  `)
})


// ✅ Complete payment (fake)
app.get("/pay/:id/complete", async (req, res) => {
  await Link.findByIdAndUpdate(req.params.id, { status: "paid" })

  res.redirect(`/success/${req.params.id}`)
})


// ✅ Reset payment
app.get("/reset/:id", async (req, res) => {
  await Link.findByIdAndUpdate(req.params.id, { status: "pending" })

  res.redirect(`/pay/${req.params.id}`)
})


// ✅ Edit amount (for testing)
app.get("/edit/:id/:amount", async (req, res) => {
  await Link.findByIdAndUpdate(req.params.id, {
    amount: req.params.amount,
    status: "pending"
  })

  res.redirect(`/pay/${req.params.id}`)
})


// ✅ Success page
app.get("/success/:id", (req, res) => {
  res.send(`
    <div style="text-align:center;margin-top:100px;font-family:sans-serif;">
      <h2>✅ Payment Successful</h2>
      <p>Payment ID: ${req.params.id}</p>

      <br/>

      <a href="/pay/${req.params.id}">
        <button>Go Back</button>
      </a>
    </div>
  `)
})


// ✅ Dashboard
app.get("/dashboard", async (req, res) => {
  const links = await Link.find().sort({ _id: -1 })

  const rows = links.map(link => `
    <tr>
      <td>${link.name}</td>
      <td>₦${link.amount}</td>
      <td>${link.status}</td>
      <td><a href="/pay/${link._id}" target="_blank">Open</a></td>
    </tr>
  `).join("")

  res.send(`
    <div style="padding:40px;font-family:sans-serif;">
      <h2>Dashboard</h2>
      <table border="1" cellpadding="10" cellspacing="0">
        <tr>
          <th>Name</th>
          <th>Amount</th>
          <th>Status</th>
          <th>Link</th>
        </tr>
        ${rows}
      </table>
    </div>
  `)
})


// ✅ Start server
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000")
})