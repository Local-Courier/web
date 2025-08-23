function print(text) {
    console.log(text);
}

function getId(element) {
    return document.getElementById(element);
}

function hide(element) {
    getId(element).classList.add('hide');
}

function show(element) {
    getId(element).classList.remove('hide');
}

function hideDelay(element, time) {
    setTimeout(() => {
        getId(element).classList.add('hide');
    }, time);
}

function open(element) {
    getId(element).classList.remove('close');
}

function close(element) {
    getId(element).classList.add('close');
}

function toggle(element, property) {
    getId(element).classList.toggle(property);
}

function closeParent(ref) {
    ref.parentNode.classList.add('close');
}

function getValue(element) {
    return getId(element).value;
}

function setValue(element, text) {
    getId(element).value = text;
}

function clearInput(element) {
    getId(element).value = "";
}

function getText(element) {
    return getId(element).innerHTML;
}

function setText(element, text) {
    getId(element).innerHTML = text;
}

function setAttributes(element, attribute, value) {
    getId(element).setAttribute(attribute, value);
}

function getChildrens(element) {
    return getId(element).children;
}

function addClass(element, property) {
    getId(element).classList.add(property);
}

function removeClass(element, property) {
    getId(element).classList.remove(property);
}

function setFontSize(element, size) {
    getId(element).style.fontSize = size;
}

function handleFontSize(element) {
    let length = (getId(element).innerHTML).length;

    if (length <= 6) {
        setFontSize(element, "36px");
    } else if (length > 6 && length <= 9) {
        setFontSize(element, "34px");
    } else if (length > 9 && length <= 12) {
        setFontSize(element, "32px");
    } else if (length > 12 && length <= 15) {
        setFontSize(element, "26px");
    }
}

// DD/MM/YYYY
function getFormattedDate() {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');      // Day with leading zero
    const month = String(today.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const year = today.getFullYear();

    return `${day}/${month}/${year}`;
}

// HH:MM AM/PM
function formatTime12Hour() {
    const timestamp = Date.now();
    const date = new Date(timestamp); // or pass Date object directly
    let hours = date.getHours();
    let minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';

    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    minutes = minutes < 10 ? '0' + minutes : minutes;

    return `${hours}:${minutes} ${ampm}`;
}

// 2 hrs 30 mins
function minuteTOtimeFormat(minutes) {
    if (isNaN(minutes) || minutes < 0) return "Invalid input";

    let hrs = Math.floor(minutes / 60);
    let mins = minutes % 60;

    let result = "";
    if (hrs > 0) result += hrs + (hrs === 1 ? " hr " : " hrs ");
    if (mins > 0) result += mins + (mins === 1 ? " min" : " mins");

    return result.trim() || "0 min";
}

// ARRAYS TYPE FUNCTIONS
function getIdArray(elementArray) {
    let elements = []
    for (let i = 0; i < elementArray.length; i++) {
        elementArray.push(getId(elementArray[i]));
    }

    return elements;
}

function hideArray(elementArray) {
    for (let i = 0; i < elementArray.length; i++) {
        hide(elementArray[i]);
    }
}

function showArray(elementArray) {
    for (let i = 0; i < elementArray.length; i++) {
        show(elementArray[i]);
    }
}
