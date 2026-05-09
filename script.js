let map;
let currentQuestion = 0;
let correctAnswers = 0;
let answered = false;
let startTime = null;
let timerInterval = null;
let rectangles = [];

const locations = [
  {
    name: "Sierra Tower",
    bounds: {
      north: 34.2392,
      south: 34.23855,
      east: -118.5288,
      west: -118.52965
    }
  },
  {
    name: "University Library",
    bounds: {
      north: 34.24025,
      south: 34.2392,
      east: -118.52935,
      west: -118.53075
    }
  },
  {
    name: "Bayramian Hall",
    bounds: {
      north: 34.2402,
      south: 34.23935,
      east: -118.53185,
      west: -118.533
    }
  },
  {
    name: "Bookstore Complex",
    bounds: {
      north: 34.23805,
      south: 34.23715,
      east: -118.52795,
      west: -118.52905
    }
  },
  {
    name: "Student Recreation Center",
    bounds: {
      north: 34.24155,
      south: 34.24025,
      east: -118.5238,
      west: -118.52545
    }
  }
];

function initMap() {
  map = new google.maps.Map(document.getElementById("map"), {
    center: { lat: 34.2394, lng: -118.5286 },
    zoom: 17,
    mapTypeId: "roadmap",
    disableDefaultUI: true,
    draggable: false,
    scrollwheel: false,
    disableDoubleClickZoom: true,
    keyboardShortcuts: false,
    gestureHandling: "none"
  });

  map.addListener("dblclick", function (event) {
    checkAnswer(event.latLng);
  });

  document.getElementById("nextButton").addEventListener("click", nextQuestion);
  document.getElementById("restartButton").addEventListener("click", restartQuiz);

  loadBestScore();
  startQuiz();
}

function startQuiz() {
  currentQuestion = 0;
  correctAnswers = 0;
  answered = false;
  startTime = new Date();

  clearRectangles();

  document.getElementById("history").innerHTML = "";
  document.getElementById("correctCount").textContent = correctAnswers;
  document.getElementById("nextButton").disabled = true;
  document.getElementById("nextButton").textContent = "Next Location";

  updateQuestionText();
  startTimer();
}

function updateQuestionText() {
  const location = locations[currentQuestion];

  document.getElementById("questionNumber").textContent = currentQuestion + 1;
  document.getElementById("prompt").textContent = "Where is " + location.name + "?";
  document.getElementById("message").textContent = "Double click the map to answer.";
}

function checkAnswer(clickedPoint) {
  if (answered || currentQuestion >= locations.length) {
    return;
  }

  answered = true;

  const location = locations[currentQuestion];
  const correct = pointIsInsideBounds(clickedPoint, location.bounds);

  if (correct) {
    correctAnswers++;
    document.getElementById("message").textContent = "Your answer is correct!";
    drawRectangle(location.bounds, "#008000");
    addHistory(location.name, true);
  } else {
    document.getElementById("message").textContent =
      "Sorry, wrong location. The correct area is shown in red.";
    drawRectangle(location.bounds, "#ff0000");
    addHistory(location.name, false);
  }

  document.getElementById("correctCount").textContent = correctAnswers;

  if (currentQuestion === locations.length - 1) {
    finishQuiz();
  } else {
    document.getElementById("nextButton").disabled = false;
  }
}

function pointIsInsideBounds(point, bounds) {
  const lat = point.lat();
  const lng = point.lng();

  return (
    lat <= bounds.north &&
    lat >= bounds.south &&
    lng <= bounds.east &&
    lng >= bounds.west
  );
}

function drawRectangle(bounds, color) {
  const rectangle = new google.maps.Rectangle({
    strokeColor: color,
    strokeOpacity: 1,
    strokeWeight: 2,
    fillColor: color,
    fillOpacity: 0.25,
    map: map,
    bounds: bounds
  });

  rectangles.push(rectangle);
}

function nextQuestion() {
  currentQuestion++;
  answered = false;

  document.getElementById("nextButton").disabled = true;

  updateQuestionText();
}

function finishQuiz() {
  stopTimer();

  const elapsed = getElapsedSeconds();
  const incorrect = locations.length - correctAnswers;

  document.getElementById("prompt").textContent = "Quiz Complete";
  document.getElementById("message").innerHTML =
    '<div class="final-score">' +
    correctAnswers +
    " Correct, " +
    incorrect +
    " Incorrect</div>Time: " +
    formatTime(elapsed);

  document.getElementById("nextButton").disabled = true;

  saveBestScore(correctAnswers, elapsed);
}

function addHistory(name, correct) {
  const item = document.createElement("div");

  item.className = correct ? "history-item correct" : "history-item wrong";
  item.textContent = "Where is " + name + "? " + (correct ? "Correct" : "Wrong");

  document.getElementById("history").appendChild(item);
}

function clearRectangles() {
  for (let i = 0; i < rectangles.length; i++) {
    rectangles[i].setMap(null);
  }

  rectangles = [];
}

function restartQuiz() {
  clearInterval(timerInterval);
  startQuiz();
}

function startTimer() {
  clearInterval(timerInterval);

  timerInterval = setInterval(function () {
    document.getElementById("timer").textContent = formatTime(getElapsedSeconds());
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

function getElapsedSeconds() {
  if (!startTime) {
    return 0;
  }

  return Math.floor((new Date() - startTime) / 1000);
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

function saveBestScore(score, seconds) {
  const best = JSON.parse(localStorage.getItem("mapQuizBestScore"));

  if (!best || score > best.score || (score === best.score && seconds < best.seconds)) {
    localStorage.setItem(
      "mapQuizBestScore",
      JSON.stringify({ score: score, seconds: seconds })
    );
  }

  loadBestScore();
}

function loadBestScore() {
  const best = JSON.parse(localStorage.getItem("mapQuizBestScore"));

  if (!best) {
    document.getElementById("bestScore").textContent = "None";
  } else {
    document.getElementById("bestScore").textContent =
      best.score + "/5 in " + formatTime(best.seconds);
  }
}