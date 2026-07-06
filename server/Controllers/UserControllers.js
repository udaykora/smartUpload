const { db, admin } = require("../FirebaseCredentials.js");
const { generateUserId } = require("../Controllers/UserId");

const getUserId = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).send("Unauthorized");
    }

    const email = req.user.email;
    const userRef = db.collection("Users").doc(email);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      const userIdVal = generateUserId();
      const tabId = generateUserId();

      
      await userRef.set({
        userId: userIdVal,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        region: null
      });

     
      const tabData = {
        tabName: "Me",
        createdAt: new Date().toISOString(),
      };

      await userRef
        .collection("Tabs")
        .doc(tabId)
        .set(tabData);

      return res.send({
        userId: userIdVal,
        tabs: { [tabId]: tabData },
        region: null
      });
    }

   
    const userData = userDoc.data();

    const tabsSnapshot = await userRef.collection("Tabs").orderBy("createdAt", "asc").get();
    const tabs = {};
    tabsSnapshot.forEach(doc => {
      tabs[doc.id] = doc.data();
    });

    return res.send({
      userId: userData.userId,
      tabs: tabs,
      region: userData.region
    });

  } catch (error) {
    console.error("getUserId error:", error);
    res.status(500).send("Server Error");
  }
};


const SaveRegion = async (req, res) => {
  try {
    const email = req.user.email;
    const { region } = req.body;

    
    await db.collection("Users").doc(email).update({ region });

    res.send({ region, status: "Success" });
  } catch (err) {
    console.error("save-region error:", err);
    res.status(500).send("Error Saving region");
  }
};

module.exports = { getUserId, SaveRegion };