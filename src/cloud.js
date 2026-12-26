// Sign-in and the online copy. Built into ../cloud-1.js (see build command in package.json).
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, connectAuthEmulator,
  onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, collection, doc, setDoc, onSnapshot, query, where,
  orderBy, serverTimestamp, Timestamp } from 'firebase/firestore';

const app = initializeApp({
  apiKey: 'AIzaSyBuyuAuRUl-DnP_ZGTSdzJgOFOWL1FYREU',
  authDomain: 'foilhub-orderform.firebaseapp.com',
  projectId: 'foilhub-orderform',
  storageBucket: 'foilhub-orderform.firebasestorage.app',
  messagingSenderId: '671259951583',
  appId: '1:671259951583:web:4fe59cc307ece7cab2046a'
});
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
const db = getFirestore(app);
if (EMULATOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}
const items = collection(db, 'shop/foilhub/items');

window.cloud = {
  onUser: callback => onAuthStateChanged(auth, callback),
  signIn: (email, password) => signInWithEmailAndPassword(auth, email, password),
  signOut: () => signOut(auth),
  /** Resolves once the server has it. `data` null marks the item as deleted. */
  send: (id, kind, data) => setDoc(doc(items, id), { kind, data, at: serverTimestamp() }),
  /** Reports everything changed since a time, then every later change. */
  listen: (since, onChange, onError) => onSnapshot(
    query(items, where('at', '>', Timestamp.fromMillis(since)), orderBy('at')),
    { includeMetadataChanges: true },
    snap => onChange(
      snap.docChanges().filter(c => c.type !== 'removed' && !c.doc.metadata.hasPendingWrites)
        .map(c => ({ id: c.doc.id, kind: c.doc.get('kind'), data: c.doc.get('data'), at: c.doc.get('at').toMillis() })),
      !snap.metadata.fromCache),
    onError)
};
window.dispatchEvent(new Event('cloudready'));
