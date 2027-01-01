import firebase_admin

from firebase_admin import firestore


# INITIALIZE FIREBASE

firebase_admin.initialize_app(
    options={
        "projectId": "smart-shop-manager-3d2c7"
    }
)


# CONNECT TO FIRESTORE

db = firestore.client()


# TEST DATABASE CONNECTION

if __name__ == "__main__":

    documents = list(
        db.collection("motor_catalogue").stream()
    )

    print("Firebase connected successfully!")
    print("Motor catalogue variants:", len(documents))