/* =========================================
   AI TRAFFIC VISION
   FRONTEND JAVASCRIPT
========================================= */


/* =========================================
   ELEMENTS
========================================= */

const imageInput = document.getElementById("imageInput");
const preview = document.getElementById("preview");
const uploadArea = document.getElementById("uploadArea");
const analyzeButton = document.getElementById("analyzeButton");
const result = document.getElementById("result");

const totalVehicles = document.getElementById("totalVehicles");
const carsCount = document.getElementById("carsCount");
const motorcyclesCount = document.getElementById("motorcyclesCount");
const busesCount = document.getElementById("busesCount");
const trucksCount = document.getElementById("trucksCount");

const vehicleChart = document.getElementById("vehicleChart");
const chartEmpty = document.getElementById("chartEmpty");


/* =========================================
   SELECT IMAGE
========================================= */

imageInput.addEventListener("change", function () {

    const file = this.files[0];

    if (!file) {
        return;
    }


    if (!file.type.startsWith("image/")) {

        alert("Please select a valid image.");

        imageInput.value = "";

        return;
    }


    const reader = new FileReader();


    reader.onload = function (event) {

        preview.src = event.target.result;

        preview.style.display = "block";

        uploadArea.classList.add("image-selected");

    };


    reader.readAsDataURL(file);

});


/* =========================================
   DRAG AND DROP
========================================= */

uploadArea.addEventListener("dragover", function (event) {

    event.preventDefault();

    uploadArea.style.borderColor = "#2589f5";

});


uploadArea.addEventListener("dragleave", function () {

    uploadArea.style.borderColor = "";

});


uploadArea.addEventListener("drop", function (event) {

    event.preventDefault();

    uploadArea.style.borderColor = "";

    const file = event.dataTransfer.files[0];

    if (!file) {
        return;
    }


    if (!file.type.startsWith("image/")) {

        alert("Please drop a valid image.");

        return;
    }


    imageInput.files = event.dataTransfer.files;


    const reader = new FileReader();


    reader.onload = function (e) {

        preview.src = e.target.result;

        preview.style.display = "block";

    };


    reader.readAsDataURL(file);

});


/* =========================================
   ANALYZE BUTTON
========================================= */

analyzeButton.addEventListener("click", async function () {

    const file = imageInput.files[0];


    if (!file) {

        showError("Please upload a traffic image first.");

        return;
    }


    /* Button loading state */

    analyzeButton.disabled = true;

    analyzeButton.querySelector(".button-text").textContent =
        "Analyzing Image...";


    result.innerHTML = `
        <div class="waiting-state">

            <div class="waiting-icon">
                ◉
            </div>

            <h3>
                AI Analysis in Progress
            </h3>

            <p>
                Processing the traffic image. Please wait...
            </p>

        </div>
    `;


    try {

        /*
         * Send image to Flask backend.
         *
         * IMPORTANT:
         * The backend endpoint is /analyze.
         */

        const formData = new FormData();

        formData.append("image", file);


        const response = await fetch("/analyze", {

            method: "POST",

            body: formData

        });


        if (!response.ok) {

            throw new Error(
                "Server returned an error: " + response.status
            );

        }


        const data = await response.json();


        console.log("AI Response:", data);


        /* Display result */

        displayResult(data);


    } catch (error) {

        console.error("Analysis error:", error);

        showError(
            "Unable to analyze the image. Please check the Flask server."
        );

    }


    /* Restore button */

    analyzeButton.disabled = false;

    analyzeButton.querySelector(".button-text").textContent =
        "Analyze Traffic";

});


/* =========================================
   DISPLAY AI RESULT
========================================= */

function displayResult(data) {

    /*
     * Different AI models may return slightly
     * different property names.
     *
     * These lines support common formats.
     */

    const trafficLevel =
        data.traffic_level ||
        data.trafficLevel ||
        data.level ||
        data.traffic ||
        "Unknown";


    const cars =
        Number(
            data.cars ??
            data.car_count ??
            data.carCount ??
            0
        );


    const motorcycles =
        Number(
            data.motorcycles ??
            data.motorcycle_count ??
            data.motorcycleCount ??
            0
        );


    const buses =
        Number(
            data.buses ??
            data.bus_count ??
            data.busCount ??
            0
        );


    const trucks =
        Number(
            data.trucks ??
            data.truck_count ??
            data.truckCount ??
            0
        );


    const total =
        Number(
            data.total_vehicles ??
            data.totalVehicles ??
            data.total ??
            cars + motorcycles + buses + trucks
        );


    /* Update dashboard numbers */

    totalVehicles.textContent = total;

    carsCount.textContent = cars;

    motorcyclesCount.textContent = motorcycles;

    busesCount.textContent = buses;

    trucksCount.textContent = trucks;


    /* Traffic level class */

    let trafficClass = "traffic-medium";


    const level =
        String(trafficLevel).toLowerCase();


    if (
        level.includes("low") ||
        level.includes("light")
    ) {

        trafficClass = "traffic-low";

    } else if (
        level.includes("high") ||
        level.includes("heavy")
    ) {

        trafficClass = "traffic-high";

    }


    /* Result panel */

    result.innerHTML = `

        <div id="trafficLevel">

            <span class="traffic-title">
                DETECTED TRAFFIC LEVEL
            </span>

            <strong class="traffic-value ${trafficClass}">
                ${escapeHTML(trafficLevel)}
            </strong>


            <div class="vehicle-details">

                <p class="total">
                    Total Vehicles: ${total}
                </p>

                <p>
                    Cars: ${cars}
                </p>

                <p>
                    Motorcycles: ${motorcycles}
                </p>

                <p>
                    Buses: ${buses}
                </p>

                <p>
                    Trucks: ${trucks}
                </p>

            </div>

        </div>

    `;


    /* Update chart */

    updateChart(
        cars,
        motorcycles,
        buses,
        trucks
    );

}


/* =========================================
   ERROR MESSAGE
========================================= */

function showError(message) {

    result.innerHTML = `

        <div class="waiting-state">

            <div class="waiting-icon">
                !
            </div>

            <h3 class="traffic-error">
                Analysis Failed
            </h3>

            <p>
                ${escapeHTML(message)}
            </p>

        </div>

    `;

}


/* =========================================
   CHART
========================================= */

let trafficChart = null;


function updateChart(
    cars,
    motorcycles,
    buses,
    trucks
) {

    if (!vehicleChart) {
        return;
    }


    /* Chart.js must be loaded */

    if (typeof Chart === "undefined") {

        console.warn(
            "Chart.js is not loaded."
        );

        return;
    }


    vehicleChart.style.display = "block";


    if (chartEmpty) {
        chartEmpty.style.display = "none";
    }


    /* Destroy previous chart */

    if (trafficChart) {

        trafficChart.destroy();

        trafficChart = null;

    }


    trafficChart = new Chart(
        vehicleChart,
        {

            type: "doughnut",

            data: {

                labels: [
                    "Cars",
                    "Motorcycles",
                    "Buses",
                    "Trucks"
                ],

                datasets: [
                    {
                        data: [
                            cars,
                            motorcycles,
                            buses,
                            trucks
                        ],

                        borderWidth: 0,

                        hoverOffset: 8
                    }
                ]

            },


            options: {

                responsive: true,

                maintainAspectRatio: false,

                cutout: "68%",


                plugins: {

                    legend: {

                        position: "bottom",

                        labels: {

                            color: "#9eb1c7",

                            padding: 18,

                            font: {
                                size: 11
                            }

                        }

                    }

                }

            }

        }
    );

}


/* =========================================
   SECURITY
========================================= */

function escapeHTML(value) {

    return String(value)

        .replace(/&/g, "&amp;")

        .replace(/</g, "&lt;")

        .replace(/>/g, "&gt;")

        .replace(/"/g, "&quot;")

        .replace(/'/g, "&#039;");

}


/* =========================================
   PAGE LOAD
========================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        console.log(
            "AI Traffic Vision frontend loaded successfully."
        );

    }
);