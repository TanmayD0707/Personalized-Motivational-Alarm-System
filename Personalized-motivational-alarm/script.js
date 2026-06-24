console.log("Alarm Project Started");

// ========================
// CONSTANT KEYS
// ========================
const ALARM_KEY = "alarmTime";
const DURATION_KEY = "alarmDuration";

// ========================
// BUILT-IN MOTIVATION AUDIOS
// ========================
const motivationPlaylist = [
    "sounds/motivation1.mp3",
    "sounds/motivation2.mp3",
    "sounds/motivation3.mp3"
];

let selectedPlaylist = [];
let uploadedAudioURLs = [];

let currentTrackIndex = 0;
let alarmAudio = new Audio();
let alarmActive = false;
let autoStopTimer = null;


// ========================
// WAIT UNTIL PAGE LOADS
// ========================
document.addEventListener("DOMContentLoaded", function () {

    const alarmTimeInput =
        document.getElementById("alarmTime");

    const setAlarmBtn =
        document.getElementById("setAlarmBtn");

    const durationSelect =
        document.getElementById("alarmDuration");

    const customAudio =
        document.getElementById("customAudio");

    const uploadedAudioList =
        document.getElementById("uploadedAudioList");

    const statusMessage =
        document.getElementById("statusMessage");

    // ========================
    // DISPLAY UPLOADED FILES
    // ========================
    customAudio.addEventListener(
        "change",
        function () {

            uploadedAudioURLs = [];

            uploadedAudioList.innerHTML = "";

            Array.from(this.files).forEach(file => {

                const audioURL =
                    URL.createObjectURL(file);

                uploadedAudioURLs.push(audioURL);

                const li =
                    document.createElement("li");

                li.textContent =
                    file.name;

                uploadedAudioList.appendChild(li);
            });
        }
    );

    // ========================
    // FORMAT TIME
    // ========================
    function formatTime(time) {

        const [hourStr, minute] =
            time.split(":");

        let hour =
            Number(hourStr);

        const ampm =
            hour >= 12 ? "PM" : "AM";

        hour =
            hour % 12 || 12;

        return `${hour}:${minute} ${ampm}`;
    }

    // ========================
    // SET ALARM
    // ========================
    setAlarmBtn.addEventListener(
        "click",
        function () {

            const time =
                alarmTimeInput.value;

            if (!time) {

                statusMessage.textContent =
                    "⚠️ Please select alarm time";

                return;
            }

            selectedPlaylist = [];

            // ========================
            // BUILT-IN AUDIOS
            // ========================
            const checkedBoxes =
                document.querySelectorAll(
                    ".motivationCheck:checked"
                );

            checkedBoxes.forEach(
                (checkbox) => {

                    selectedPlaylist.push(
                        motivationPlaylist[
                            Number(
                                checkbox.value
                            )
                        ]
                    );
                }
            );

            // ========================
            // UPLOADED AUDIOS
            // ========================
            uploadedAudioURLs.forEach(
                (audio) => {

                    selectedPlaylist.push(
                        audio
                    );
                }
            );

            if (
                selectedPlaylist.length === 0
            ) {

                statusMessage.textContent =
                    "⚠️ Select or upload at least one motivation audio";

                return;
            }

            localStorage.setItem(
                ALARM_KEY,
                time
            );

            localStorage.setItem(
                DURATION_KEY,
                durationSelect.value
            );

            statusMessage.innerHTML =
                `✅ Alarm set for ${formatTime(time)}<br>
                 Duration: ${durationSelect.value} minutes`;
        }
    );

});


// ===================================================
// ALARM CHECKER
// ===================================================

console.log("Alarm Checker Started");

setInterval(checkAlarm, 1000);

function checkAlarm() {

    const savedAlarm =
        localStorage.getItem(ALARM_KEY);

    if (
        !savedAlarm ||
        alarmActive
    ) return;

    const now =
        new Date();

    const currentTime =
        now.getHours()
            .toString()
            .padStart(2, "0")
        +
        ":"
        +
        now.getMinutes()
            .toString()
            .padStart(2, "0");

    if (
        currentTime === savedAlarm
    ) {

        const statusMessage =
            document.getElementById(
                "statusMessage"
            );

        statusMessage.innerHTML =
            `⏰ WAKE UP!<br>
             Alarm is ringing...`;

        alarmActive = true;

        currentTrackIndex = 0;

        playMotivationPlaylist();

        startAutoStopTimer();

        localStorage.removeItem(
            ALARM_KEY
        );
    }
}


// ===================================================
// PLAY ALL AUDIOS
// ===================================================

function playMotivationPlaylist() {

    if (
        !alarmActive ||
        selectedPlaylist.length === 0
    ) {
        return;
    }

    alarmAudio.src =
        selectedPlaylist[
            currentTrackIndex
        ];

    alarmAudio.play();

    console.log(
        "Playing:",
        selectedPlaylist[
            currentTrackIndex
        ]
    );

    alarmAudio.onended =
        function () {

            currentTrackIndex++;

            if (
                currentTrackIndex >=
                selectedPlaylist.length
            ) {

                currentTrackIndex = 0;
            }

            playMotivationPlaylist();
        };
}


// ===================================================
// AUTO STOP TIMER
// ===================================================

function startAutoStopTimer() {

    const duration =
        localStorage.getItem(
            DURATION_KEY
        ) || 3;

    const durationMs =
        Number(duration) *
        60 *
        1000;

    autoStopTimer =
        setTimeout(
            stopAlarm,
            durationMs
        );
}


// ===================================================
// STOP ALARM
// ===================================================

function stopAlarm() {

    const statusMessage =
        document.getElementById(
            "statusMessage"
        );

    statusMessage.innerHTML =
        `✔ Alarm completed successfully<br>
         Have a productive day!`;

    alarmAudio.pause();

    alarmAudio.currentTime = 0;

    alarmActive = false;

    currentTrackIndex = 0;

    clearTimeout(
        autoStopTimer
    );

    localStorage.removeItem(
        DURATION_KEY
    );
}