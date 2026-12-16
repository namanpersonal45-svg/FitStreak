// Get HTML elements
const form = document.getElementById("activityForm");

const dateInput = document.getElementById("date");
const activityInput = document.getElementById("activity");
const minutesInput = document.getElementById("minutes");
const energyInput = document.getElementById("energy");

const historyDiv = document.getElementById("activityHistory");
const filterActivity = document.getElementById("filterActivity");
const searchActivity = document.getElementById("searchActivity");
// Load previously saved activities
let activities = JSON.parse(
    localStorage.getItem("fitstreakActivities") || "[]"
);
let weeklyGoalTarget = Number(
    localStorage.getItem("fitstreakWeeklyGoal")
) || 300;
// Save activities in browser
function saveActivities() {
    localStorage.setItem(
        "fitstreakActivities",
        JSON.stringify(activities)
    );
}
// Update dashboard statistics
function updateDashboard() {
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setHours(0, 0, 0, 0);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const lastSevenDays = activities.filter(item => {
        const [year, month, day] = item.date.split("-").map(Number);
        const activityDate = new Date(year, month - 1, day);

        return activityDate >= sevenDaysAgo &&
               activityDate <= today;
    });

    const total = lastSevenDays.reduce(
        (sum, item) => sum + item.minutes, 0
    );

    const activeDays = new Set(
        lastSevenDays.map(item => item.date)
    ).size;

    document.getElementById("totalMinutes").textContent = total;
    document.getElementById("activeDays").textContent = activeDays;
    // Update weekly goal progress
const weeklyGoal = weeklyGoalTarget;
const percentage = Math.min((total / weeklyGoal) * 100, 100);

document.getElementById("goalProgressBar").style.width =
    percentage + "%";

document.getElementById("goalProgressText").textContent =
    total + " / " + weeklyGoal + " minutes";

document.getElementById("goalPercentage").textContent =
    Math.round(percentage) + "% completed";
    // Activity Breakdown Chart
const activityTypes = ["Walking", "Running", "Cycling", "Sports", "Other"];

const activityTotals = activityTypes.map(type => {
    return lastSevenDays
        .filter(item => item.activity === type)
        .reduce((sum, item) => sum + item.minutes, 0);
});

const chartCanvas = document.getElementById("activityChart");

if (chartCanvas && window.Chart) {
    if (window.activityBreakdownChart) {
        window.activityBreakdownChart.destroy();
    }

    window.activityBreakdownChart = new Chart(chartCanvas, {
        type: "bar",
        data: {
            labels: activityTypes,
            datasets: [{
                label: "Active Minutes",
                data: activityTotals,
                backgroundColor: [
                    "#3498db",
                    "#2ecc71",
                    "#f39c12",
                    "#9b59b6",
                    "#e74c3c"
                ]
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}
// Inactivity Alert
const inactivityAlert = document.getElementById("inactivityAlert");

if (activities.length === 0) {
    inactivityAlert.textContent = "No activities recorded yet. Start moving today!";
} else {
    const latestDate = activities
        .map(item => new Date(item.date + "T00:00:00"))
        .sort((a, b) => b - a)[0];

    const currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    const daysInactive = Math.floor(
        (currentDate - latestDate) / (1000 * 60 * 60 * 24)
    );

    if (daysInactive >= 3) {
        inactivityAlert.textContent =
            "You haven't recorded activity for 3 or more days. Time to get moving!";
    } else {
        inactivityAlert.textContent =
            "Great! Keep up your activity streak.";
    }
}
// Weekly Goal Alert
const goalAlert = document.getElementById("goalAlert");

const remainingMinutes = Math.max(weeklyGoal - total, 0);

if (remainingMinutes === 0) {
    goalAlert.textContent =
        "Congratulations! You have achieved your weekly goal!";
} else {
    goalAlert.textContent =
        "You need " + remainingMinutes +
        " more minutes to reach your weekly goal.";
}
}
// Display activities
function displayActivities() {


    historyDiv.innerHTML = "";
    updateDashboard();
    if (activities.length === 0) {
        historyDiv.textContent = "No activities recorded yet.";
        return;
    }

    const sortedActivities = [...activities].sort(
        (a, b) => b.date.localeCompare(a.date)
    );
const selectedActivity = filterActivity.value;
const searchText = searchActivity.value.toLowerCase().trim();


const filteredActivities = sortedActivities.filter(item => {
    const matchesFilter =
        selectedActivity === "All" ||
        item.activity === selectedActivity;

    const matchesSearch =
        item.activity.toLowerCase().includes(searchText);

    return matchesFilter && matchesSearch;
});

if (filteredActivities.length === 0) {
    historyDiv.textContent = "No activities found for this filter.";
    return;
}
   filteredActivities.forEach((item) => {

        const card = document.createElement("div");
        card.className = "stat-card";

        const details = document.createElement("p");

        details.textContent =
            item.date + " | " +
            item.activity + " | " +
            item.minutes + " minutes | Energy: " +
            item.energy + "/5";

        // Create Edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        // Create Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.style.background = "#c0392b";

        // Edit activity
        editButton.addEventListener("click", function() {

            const newDate = prompt("Enter new date:", item.date);
            if (newDate === null) return;

            const newActivity = prompt(
                "Enter new activity:", item.activity
            );
            if (newActivity === null) return;

            const newMinutes = prompt(
                "Enter new minutes:", item.minutes
            );
            if (newMinutes === null) return;

            const newEnergy = prompt(
                "Enter energy rating (1-5):", item.energy
            );
            if (newEnergy === null) return;

            const dateParts = newDate.split("-").map(Number);
            const [year, month, day] = dateParts;
            const parsedDate = new Date(year, month - 1, day);
            const today = new Date();
            today.setHours(23, 59, 59, 999);

            const validDate =
                /^\d{4}-\d{2}-\d{2}$/.test(newDate) &&
                parsedDate.getFullYear() === year &&
                parsedDate.getMonth() === month - 1 &&
                parsedDate.getDate() === day &&
                parsedDate <= today;

            const minutes = Number(newMinutes);
            const energy = Number(newEnergy);

            if (
                !validDate ||
                !["Walking", "Running", "Cycling", "Sports", "Other"].includes(newActivity) ||
                !Number.isInteger(minutes) ||
                minutes <= 0 ||
                !Number.isInteger(energy) ||
                energy < 1 ||
                energy > 5
            ) {
                alert("Invalid details! Please try again.");
                return;
            }

            // Update record
            item.date = newDate;
            item.activity = newActivity;
            item.minutes = minutes;
            item.energy = energy;

            saveActivities();
            displayActivities();

            alert("Activity updated successfully!");

        });

        // Delete activity
        deleteButton.addEventListener("click", function() {

            const confirmDelete = confirm(
                "Are you sure you want to delete this activity?"
            );

            if (confirmDelete) {

                activities = activities.filter(
                    activity => activity.id !== item.id
                );

                saveActivities();
                displayActivities();

                alert("Activity deleted successfully!");
            }

        });

        card.appendChild(details);
        card.appendChild(editButton);
        card.appendChild(deleteButton);

        historyDiv.appendChild(card);

    });
}

// Add new activity
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const date = dateInput.value;
    const activity = activityInput.value;
    const minutes = Number(minutesInput.value);
    const energy = Number(energyInput.value);

    const selectedDate = new Date(date + "T00:00:00");
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    if (
        !date ||
        !activity ||
        !energyInput.value ||
        !Number.isInteger(minutes) ||
        minutes <= 0 ||
        !Number.isInteger(energy) ||
        energy < 1 ||
        energy > 5 ||
        Number.isNaN(selectedDate.getTime()) ||
        selectedDate > today
    ) {
        alert("Please enter valid activity details.");
        return;
    }

    const newActivity = {
        id: crypto.randomUUID(),
        date: date,
        activity: activity,
        minutes: minutes,
        energy: energy
    };

    activities.push(newActivity);
    saveActivities();
    displayActivities();
    form.reset();

    alert("Activity added successfully!");
});
// Update history when filter changes
filterActivity.addEventListener("change", displayActivities);
searchActivity.addEventListener("input", displayActivities);
// Display saved records when page opens
displayActivities();
// Save weekly goal
document.getElementById("weeklyGoalInput").value = weeklyGoalTarget;

document.getElementById("saveGoalButton").addEventListener("click", function () {
    const newGoal = Number(
        document.getElementById("weeklyGoalInput").value
    );

    if (!Number.isInteger(newGoal) || newGoal <= 0) {
        alert("Please enter a valid weekly goal.");
        return;
    }

    weeklyGoalTarget = newGoal;

    localStorage.setItem("fitstreakWeeklyGoal", weeklyGoalTarget);

    updateDashboard();

    alert("Weekly goal saved successfully!");
});