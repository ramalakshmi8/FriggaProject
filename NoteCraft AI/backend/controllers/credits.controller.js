import Stripe from "stripe";
import UserModel from "../models/user.model.js";
import dotenv from "dotenv";
dotenv.config();

import {paymentCredits} from "../utils/validation.js";
const stripe = () => new Stripe(process.env.STRIPE_SECRET_KEY);

const CREDIT_MAP = {
  100: 50,
  200: 120,
  500: 300,
};

export const createCreditsOrder = async (req, res) => {
  try {
    const userId = req.userId;
    // const { amount } = req.body;
    const amount = Number(req.body.amount);

    if (!CREDIT_MAP[amount]) {
      return res.status(400).json({ message: "invalid credit plan" });
    }

    const configuredOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean);
    const clientUrl = configuredOrigins.includes(req.headers.origin)
      ? req.headers.origin
      : configuredOrigins[0];

    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      success_url: `${clientUrl}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/payment-failed`,
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: `${CREDIT_MAP[amount]} Credits`,
            },
            unit_amount: amount * 100,
          },
          quantity: 1,
        },
      ],
      metadata: {
        userId,
        credits: CREDIT_MAP[amount],
      },
    });

    res.status(200).json({ url: session.url });
  } catch (error) {
    console.error("Stripe error:", error);
    res.status(500).json({ message: "stripe error" });
  }
};

export const stripeWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe().webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch (err) {
    console.log("Webhook signature error", err.message);
    return res.status(400).send("Webhook error");
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const userId = session.metadata?.userId;
    const creditsToAdd = paymentCredits(session);

    if (!userId || !creditsToAdd) {
      return res.status(400).json({ message: "invalid metadata" });
    }

    await UserModel.findOneAndUpdate(
      {_id:userId,processedPayments:{$ne:session.id}},
      {
        $inc: { credits: creditsToAdd },
        $set: { isCreditAvailable: true },
        $addToSet:{processedPayments:session.id},
      },
      { new: true },
    );
  }

  res.json({ received: true });
};

export async function paymentStatus(req,res){
  res.set("Cache-Control","no-store");
  res.set("Pragma","no-cache");

  try {
    let confirmed=await UserModel.exists({_id:req.userId,processedPayments:req.params.id});
    if (!confirmed) {
      const session=await stripe().checkout.sessions.retrieve(req.params.id);
      const creditsToAdd=paymentCredits(session);
      if (
        creditsToAdd &&
        session.metadata?.userId &&
        String(session.metadata.userId)===String(req.userId)
      ) {
        const user=await UserModel.findOneAndUpdate(
          {_id:req.userId,processedPayments:{$ne:req.params.id}},
          {
            $inc:{credits:creditsToAdd},
            $set:{isCreditAvailable:true},
            $addToSet:{processedPayments:req.params.id},
          },
          {new:true},
        );
        confirmed=Boolean(user);
      }
    }
    return res.status(200).json({confirmed:!!confirmed});
  } catch (error) {
    console.error("Payment status error:", error);
    return res.status(200).json({confirmed:false});
  }
}
