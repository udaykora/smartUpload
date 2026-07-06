const { db, admin } = require("../FirebaseCredentials.js");
const { generateUserId } = require("./UserId");

const createTab = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).send("Unauthorized");
    }

    const email = req.user.email;
    const { tabName } = req.body;

    if (!tabName) {
      return res.status(400).send("Tab name is required");
    }

    const userRef = db.collection("Users").doc(email);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return res.status(404).send("User not found");
    }

    const tabId = generateUserId();
    const newTab = {
      tabName,
      createdAt: new Date().toISOString(),
    };

    await userRef.collection("Tabs").doc(tabId).set(newTab);

    res.send({
      message: "Tab created",
      tabId,
      tab: newTab,
    });

  } catch (error) {
    console.error(error);
    res.status(500).send("Server Error");
  }
};


const updateTab = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).send("Unauthorized");
    }

    const email = req.user.email;
    const { tabId } = req.params;
    const { tabName: newTabName } = req.body;

    if (!newTabName || !tabId) {
      return res.status(400).send("Tab ID and new tab name are required");
    }

   
    await db
      .collection("Users")
      .doc(email)
      .collection("Tabs")
      .doc(tabId)
      .update({ tabName: newTabName });

    res.send({
      message: "Tab updated successfully",
      tabId,
    });

  } catch (error) {
    console.error(error);
    res.status(500).send("Server Error");
  }
};

module.exports = { createTab, updateTab };