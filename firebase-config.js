// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDWcQ73VA8qRNXE6oUR7cFDDb7jdG0hrtk",
  authDomain: "approval-system-da755.firebaseapp.com",
  projectId: "approval-system-da755",
  storageBucket: "approval-system-da755.firebasestorage.app",
  messagingSenderId: "805795610684",
  appId: "1:805795610684:web:f85a0f24db713fa4744339",
  measurementId: "G-LF7ZGGF5LZ"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Database functions
const DatabaseService = {
    // Save request to database
    async saveRequest(request) {
        try {
            await db.collection('requests').add({
                ...request,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            return true;
        } catch (error) {
            console.error('Error saving request:', error);
            return false;
        }
    },

    // Get all requests
    async getRequests() {
        try {
            const snapshot = await db.collection('requests')
                .orderBy('createdAt', 'desc')
                .get();
            
            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            console.error('Error getting requests:', error);
            return [];
        }
    },

    // Update request status
    async updateStatus(requestId, newStatus) {
        try {
            await db.collection('requests').doc(requestId).update({
                status: newStatus,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            return true;
        } catch (error) {
            console.error('Error updating status:', error);
            return false;
        }
    },

    // Delete request
    async deleteRequest(requestId) {
        try {
            await db.collection('requests').doc(requestId).delete();
            return true;
        } catch (error) {
            console.error('Error deleting request:', error);
            return false;
        }
    }
};
