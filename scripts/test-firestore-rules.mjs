import fs from "node:fs";
import assert from "node:assert/strict";
import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import { collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from "firebase/firestore";

const projectId = "demo-pravi-website-rules";
const emulator = process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8080";
const [host, portText] = emulator.split(":");
const port = Number(portText || 8080);
if (!projectId.startsWith("demo-")) throw new Error("Rules tests must use a demo project ID.");
if (!Number.isInteger(port)) throw new Error("Invalid Firestore emulator port.");

const rules = fs.readFileSync(new URL("../firestore.rules", import.meta.url), "utf8");
const testEnv = await initializeTestEnvironment({
  projectId,
  firestore: { host, port, rules }
});

try {
  await testEnv.clearFirestore();
  await testEnv.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    await setDoc(doc(db, "articles", "published-article"), {
      status: "published",
      title: "Public article",
      content: "Public content"
    });
    await setDoc(doc(db, "articles", "draft-article"), {
      status: "draft",
      title: "Private draft",
      content: "Draft content"
    });
  });

  const publicDb = testEnv.unauthenticatedContext().firestore();
  const ordinaryDb = testEnv.authenticatedContext("ordinary-user", {
    email: "visitor@example.com",
    email_verified: true
  }).firestore();
  const unverifiedAdminDb = testEnv.authenticatedContext("unverified-admin", {
    email: "catusharjain9@gmail.com",
    email_verified: false
  }).firestore();
  const adminDb = testEnv.authenticatedContext("pravi-admin", {
    email: "catusharjain9@gmail.com",
    email_verified: true
  }).firestore();

  await assertSucceeds(getDoc(doc(publicDb, "articles", "published-article")));
  await assertFails(getDoc(doc(publicDb, "articles", "draft-article")));
  await assertFails(getDoc(doc(ordinaryDb, "articles", "draft-article")));
  await assertSucceeds(getDoc(doc(adminDb, "articles", "draft-article")));

  const publishedQuery = query(collection(publicDb, "articles"), where("status", "==", "published"));
  const publicResults = await assertSucceeds(getDocs(publishedQuery));
  assert.equal(publicResults.size, 1, "Public query must return only published articles");
  assert.equal(publicResults.docs[0].id, "published-article");

  await assertFails(setDoc(doc(publicDb, "articles", "public-write"), { status: "published" }));
  await assertFails(setDoc(doc(ordinaryDb, "articles", "user-write"), { status: "draft" }));
  await assertFails(updateDoc(doc(ordinaryDb, "articles", "published-article"), { title: "Tampered" }));
  await assertFails(deleteDoc(doc(ordinaryDb, "articles", "published-article")));
  await assertFails(setDoc(doc(unverifiedAdminDb, "articles", "unverified-write"), { status: "draft" }));

  await assertSucceeds(setDoc(doc(adminDb, "articles", "admin-created"), {
    status: "draft",
    title: "Administrator draft"
  }));
  await assertSucceeds(updateDoc(doc(adminDb, "articles", "draft-article"), {
    title: "Administrator updated draft"
  }));
  await assertSucceeds(deleteDoc(doc(adminDb, "articles", "admin-created")));

  const allAdminArticles = await assertSucceeds(getDocs(collection(adminDb, "articles")));
  assert.ok(allAdminArticles.size >= 1, "Verified administrator should be able to review drafts and published articles");

  console.log("Firestore emulator rules tests passed: public published-only reads, private drafts, admin-only writes and verified-admin enforcement.");
} finally {
  await testEnv.cleanup();
}
