from flask import Flask, render_template, request, jsonify
from ultralytics import YOLO
import os

app = Flask(__name__)

# =========================================
# UPLOAD FOLDER
# =========================================

UPLOAD_FOLDER = "uploads"

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER


# =========================================
# LOAD YOLO MODEL
# =========================================

model = YOLO("yolo11n.pt")


# =========================================
# HOME PAGE
# =========================================

@app.route("/")
def home():
    return render_template("index.html")


# =========================================
# ANALYZE IMAGE
# =========================================

@app.route("/analyze", methods=["POST"])
def analyze():

    # Check image
    if "image" not in request.files:

        return jsonify({
            "error": "No image uploaded"
        }), 400


    image = request.files["image"]


    # Check filename
    if image.filename == "":

        return jsonify({
            "error": "No image selected"
        }), 400


    # Save image
    filepath = os.path.join(
        app.config["UPLOAD_FOLDER"],
        image.filename
    )

    image.save(filepath)


    print("Image received:", image.filename)


    # =========================================
    # YOLO DETECTION
    # =========================================

    results = model(filepath)


    # Vehicle counters

    vehicle_count = 0

    cars = 0
    motorcycles = 0
    buses = 0
    trucks = 0


    # =========================================
    # COUNT VEHICLES
    # =========================================

    for result in results:

        for box in result.boxes:

            class_id = int(box.cls[0])


            if class_id == 2:

                cars += 1
                vehicle_count += 1


            elif class_id == 3:

                motorcycles += 1
                vehicle_count += 1


            elif class_id == 5:

                buses += 1
                vehicle_count += 1


            elif class_id == 7:

                trucks += 1
                vehicle_count += 1


    # =========================================
    # TRAFFIC LEVEL
    # =========================================

    if vehicle_count <= 3:

        traffic_level = "LOW"

    elif vehicle_count <= 7:

        traffic_level = "MEDIUM"

    else:

        traffic_level = "HIGH"


    # =========================================
    # PRINT RESULT
    # =========================================

    print("Cars:", cars)
    print("Motorcycles:", motorcycles)
    print("Buses:", buses)
    print("Trucks:", trucks)
    print("Total vehicles:", vehicle_count)
    print("Traffic level:", traffic_level)


    # =========================================
    # SEND RESULT TO FRONTEND
    # =========================================

    return jsonify({

        "traffic_level": traffic_level,

        "total_vehicles": vehicle_count,

        "cars": cars,

        "motorcycles": motorcycles,

        "buses": buses,

        "trucks": trucks

    })


# =========================================
# APPLICATION START
# =========================================

if __name__ == "__main__":

    port = int(
        os.environ.get(
            "PORT",
            5000
        )
    )

    app.run(
        host="0.0.0.0",
        port=port,
        debug=False
    )
