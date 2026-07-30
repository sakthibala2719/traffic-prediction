function predictTraffic() {

    // Get values from form
    let day = document.getElementById("day").value;
    let hour = document.getElementById("hour").value;
    let temp = document.getElementById("temp").value;
    let weather = document.getElementById("weather").value;

    let carCount = document.getElementById("carCount").value;
    let bikeCount = document.getElementById("bikeCount").value;
    let busCount = document.getElementById("busCount").value;
    let truckCount = document.getElementById("truckCount").value;


    // Check empty inputs
    if (
        day === "" ||
        hour === "" ||
        temp === "" ||
        weather === "" ||
        carCount === "" ||
        bikeCount === "" ||
        busCount === "" ||
        truckCount === ""
    ) {

        document.getElementById("result").innerHTML =
            "⚠️ Please fill all fields";

        return;
    }


    // Show loading
    document.getElementById("result").innerHTML =
        "⏳ Predicting traffic...";


    // Send data to Flask
    fetch("/predict", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({

            day: day,
            hour: hour,
            temp: temp,
            weather: weather,

            carCount: carCount,
            bikeCount: bikeCount,
            busCount: busCount,
            truckCount: truckCount

        })

    })


    // Convert response
    .then(response => {

        if (!response.ok) {
            throw new Error("Server Error");
        }

        return response.json();

    })


    // Display prediction
    .then(data => {

        console.log("Flask Response:", data);

        if (data.error) {
            throw new Error(data.error);
        }

        document.getElementById("result").innerHTML =
            "🚦 Traffic Status : " + data.traffic;

    })


    // Handle errors
    .catch(error => {

        console.error("Prediction Error:", error);

        document.getElementById("result").innerHTML =
            "❌ Prediction Failed<br>" +
            "<small>" + error.message + "</small>";

    });

}