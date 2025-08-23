let sectionNo = 1;
let avlMsg = "✔ Available, Do you want to proceed?";
let notAvlMsg = "✘ We're not available right now, please try again later";
let alertMsg = getId("alertMsg");
let Amount = 0;
let duration = 0;
let UserCount = 0;
let deliveryMode = null;

function showsuggessions(ref) {
    let dropdownlist;
    // console.log(ref.id);
    if (ref.id == "pickupInput") {
        dropdownlist = getId("dropdownlist");
    } else if (ref.id == "deliveryInput") {
        dropdownlist = getId("dropdownlist2");
    }

    // console.log(dropdownlist);

    dropdownlist.innerHTML = "";
    dropdownlist.classList.remove('hide');

    getId("checkBtn").innerHTML = "Check";

    let filteredArray = [];

    areas.forEach(element => {
        if (element.toLowerCase().includes(ref.value.toLowerCase())) {
            filteredArray.push(element);
        }
    });

    if (filteredArray.length != 0) {
        filteredArray.forEach(element2 => {
            let li = document.createElement("li");
            li.textContent = element2;
            if (ref.id == "pickupInput") {
                li.setAttribute("onclick", "selectArea(this,'pickupInput')");
            } else if (ref.id == "deliveryInput") {
                li.setAttribute("onclick", "selectArea(this,'deliveryInput')");
            }
            dropdownlist.appendChild(li);
        });
    } else {
        let li = document.createElement("li");
        li.textContent = "Area Not Found!";
        li.classList.add("notFound");
        dropdownlist.appendChild(li);
    }
}

function selectArea(ref, inputRef) {
    if (inputRef == 'pickupInput') {
        hide('dropdownlist');
        getId("pickupInput").value = ref.innerText;
        setPickup_Delivery_Points(ref.innerHTML, 'pickPointIP');
    } else if (inputRef == 'deliveryInput') {
        hide('dropdownlist2');
        getId("deliveryInput").value = ref.innerText;
        setPickup_Delivery_Points(ref.innerHTML, 'delPointIP');
    }
}

function setPickup_Delivery_Points(Area, select) {
    let selectID = getId(select);
    let points = []

    if (def_PD.includes(Area)) {
        points = [Area + " Bus Stop"];
    } else if (custom_PD.includes(Area)) {
        points = custom_PD_Data[Area];
    }

    selectID.innerHTML = "";

    let option = document.createElement("option");
    option.value = "--Select--";
    option.innerHTML = "--Select--";
    selectID.appendChild(option);

    points.forEach(element => {
        let option = document.createElement("option");
        option.value = element;
        option.innerHTML = element;
        selectID.appendChild(option);
    });
}

function showProcessing() {
    let btn = getId("checkBtn");
    btn.disabled = true;
    btn.innerHTML = `Please Wait 
    <span class="dot"></span>
    <span class="dot"></span>
    <span class="dot"></span>`;
}

function checkPrice() {
    let P_Area = getValue('pickupInput');
    let P_Point = getValue('pickPointIP');
    let D_Area = getValue('deliveryInput');
    let D_Point = getValue('delPointIP');
    let P_Category = getValue('parcelCategoryIP');
    let O_Parcel = getValue('otherParcelInput_IP');

    let valid = false;

    if (checkInputArray(['pickupInput', 'deliveryInput']) && checkInputArray(['pickPointIP', 'delPointIP', 'parcelCategoryIP'], 2)) {
        if (P_Category == "Other") {
            if (checkInput('otherParcelInput_IP')) {
                valid = true;
            } else {
                valid = false;
                showOrderErrorMessage("Please Mention Parcel Name");
            }
        } else {
            valid = true
        }
    } else {
        showOrderErrorMessage("Please fill all the required fields");
    }

    if (valid) {
        showProcessing();
        setText('pricePopUpNA_Heading', P_Area + " - " + D_Area);
        setText('pricePopUp_Heading', P_Area + " - " + D_Area);

        (async () => {
            try {
                let result = await fetch_Fare_Time(P_Area, D_Area);
                console.log(result);

                let NormalTime = minuteTOtimeFormat(result.NormalTime);
                let MetroTime = minuteTOtimeFormat(result.MetroTime);

                Amount = result.NormalPrice + " - " + result.MetroPrice;
                duration = NormalTime + " - " + MetroTime;

                if (result.MetroPrice == "0" || result.MetroTime == "0") {
                    hide('ExpressBlock');
                    hide('ExpressBlockNA');
                } else {
                    show('ExpressBlock');
                    show('ExpressBlockNA');
                }

                setText('Nd_Price', result.NormalPrice);
                setText('Nd_Time', NormalTime);
                setText('ExD_Price', result.MetroPrice);
                setText('ExD_Time', MetroTime);

                setText('Nd_Price_NA', result.NormalPrice);
                setText('Nd_Time_NA', NormalTime);
                setText('ExD_Price_NA', result.MetroPrice);
                setText('ExD_Time_NA', MetroTime);

            } catch (err) {
                console.error("Error occurred:", err);
            }
        })();

        let dutySts, avlAreas = [];

        firebase.database().ref("ondutyStatus").once("value", function (snapshot) {
            const data = snapshot.val();
            dutySts = data;
        }).then(() => {
            firebase.database().ref("AVL_Areas").once("value", function (snapshot) {
                const data = snapshot.val();
                if (data.includes(",")) {
                    avlAreas = data.split(",");
                } else {
                    avlAreas.push(data);
                }
            }).then(() => {
                getId('checkBtn').disabled = false;
                getId('checkBtn').textContent = "Check";

                if (dutySts == 0) {
                    show('pricePopUp_NA');
                    hide('pricePopUp');
                    addDataFirebase("offDuty", [P_Area, P_Point, D_Area, D_Point, P_Category, O_Parcel, "Offduty", Amount, duration]);
                } else if (dutySts == 1) {
                    if (avlAreas.includes("ALL")) {
                        show('pricePopUp');
                        hide('pricePopUp_NA');
                    } else {
                        if (avlAreas.includes(P_Area)) {
                            show('pricePopUp');
                            hide('pricePopUp_NA');
                        } else {
                            show('pricePopUp_NA');
                            hide('pricePopUp');
                            addDataFirebase("offDuty", [P_Area, P_Point, D_Area, D_Point, P_Category, O_Parcel, "Offduty", Amount, duration]);
                        }
                    }
                }
            });
        });
    }
}

function closePlaceOrder() {
    if (getText('Copy_SendBtn') == "Copy &amp; Send") {
        window.location.reload();
    } else {
        hide('pricePopUp');
    }
}

function placeOrder(ref) {
    let P_Area = getValue('pickupInput');
    let P_Point = getValue('pickPointIP');
    let D_Area = getValue('deliveryInput');
    let D_Point = getValue('delPointIP');
    let P_Category = getValue('parcelCategoryIP');
    let O_Parcel = getValue('otherParcelInput_IP');
    let deliveryModeString = null;
    let NormalCode, ExpressCode;

    if (deliveryMode == null) {
        alert("Please Select Delivery Option!");
    } else {
        if (ref.innerHTML == "Place Request") {
            ref.innerHTML = "Copy & Send";

            firebase.database().ref("C_Count").once("value", function (snapshot) {
                UserCount = snapshot.val();
                NormalCode = "LC" + UserCount + "CDN" + P_Category[0];
                ExpressCode = "LC" + UserCount + "ECD" + P_Category[0];

                setText('Nd_Code', NormalCode);
                setText('ExD_Code', ExpressCode);
            }).then(() => {
                hide("NormalBlock");
                hide("ExpressBlock");
                show("Nd_Code");
                show("ExD_Code");

                show(deliveryMode);
                show("OrderPlaceMsg");
                hide("OrderSelectMsg");

                if (deliveryMode == "ExpressBlock") {
                    deliveryModeString = "Express";
                } else if (deliveryMode == "NormalBlock") {
                    deliveryModeString = "Standard";
                }

                addDataFirebase("onDuty", [P_Area, P_Point, D_Area, D_Point, P_Category, O_Parcel, "Pending", Amount, duration], deliveryModeString);
            });
        } else if (ref.innerHTML == "Copy &amp; Send") {
            if (deliveryMode == "ExpressBlock") {
                copyAndSendCode(getText('ExD_Code'));
            } else if (deliveryMode == "NormalBlock") {
                copyAndSendCode(getText('Nd_Code'));
            }
        }
    }

}

async function fetch_Fare_Time(pickup, delivery) {
    try {
        const response = await fetch("prices.json");
        const data = await response.json();

        let value = data[pickup][delivery]; // e.g. "100-130,85-60"

        let [prices, durationF] = value.split(",");
        let [NormalPrice, MetroPrice] = prices.split("-");
        let [NormalTime, MetroTime] = durationF.split("-");

        return { NormalPrice, NormalTime, MetroPrice, MetroTime };
    } catch (err) {
        console.error("Error loading JSON:", err);
        return null;
    }
}

function addDataFirebase(path, elements, deliveryMode = "Offline") {
    firebase.database().ref("C_Count").once("value", function (snapshot) {
        UserCount = snapshot.val();
    }).then(() => {

        firebase.database().ref(path + "/LC" + UserCount).set({
            P_Area: elements[0],
            P_Point: elements[1],
            D_Area: elements[2],
            D_Point: elements[3],
            P_Category: elements[4],
            O_Parcel: elements[5],
            Status: elements[6],
            KEY: "LC" + UserCount,

            Amount: elements[7],
            Duration: elements[8],
            deliveryMode: deliveryMode,

            time: formatTime12Hour(),
            date: getFormattedDate()
        }).then(() => {
            UserCount++;
            firebase.database().ref("C_Count").set(UserCount);
        }).catch((error) => {
            alert("Error while processing the request:" + error);
        })
    }).catch((error) => {
        alert("Error while processing the request:" + error);
    });

}

function copyAndSendCode(code) {
    copyText(code);
    showToast("Copied: " + code);
    let a = document.createElement("a");
    a.href = "https://wa.me/918367629464?text="
        + code
        + "%0A--------------------------------%0A"
        + "Please don't change anything!";
    a.target = "blank"
    a.click();
}

function copyText(element) {
    const text = element;

    // Clipboard API version (modern, cleaner)
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text)
            // .then(() => alert("Copied: " + text))
            .catch(err => alert("Failed to copy: " + err));
    } else {
        // Fallback for older browsers
        const textarea = document.createElement("textarea");
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
        // alert("Copied: " + text);
    }
}

function selectDeliveryOption(ref) {
    getId('ExpressBlock').classList.remove("selected");
    getId('NormalBlock').classList.remove("selected");

    ref.classList.add("selected");
    removeClass('Copy_SendBtn', 'disable');
    deliveryMode = ref.id;
}

function showToast(msg) {
    getId('toast').innerHTML = msg;
    show('toast');
    setInterval(() => {
        hide('toast');
    }, 3000);
}

function openTrackForm() {
    hide('checkFareForm');
    show('trackOrderForm');
}

function openOrderForm() {
    show('checkFareForm');
    hide('trackOrderForm');
}

function TrackOrder() {
    let orderNumber = getValue('ord_input_track');
    let mobileNumber = getValue('mob_input_track');
    let TrackItem = null;

    if (orderNumber != "" && mobileNumber != "") {
        firebase.database().ref("confirmedOrders/" + orderNumber).once("value", function (snapshot) {
            const data = snapshot.val();
            if (data != null) {
                if (data.S_Mobile == mobileNumber) {
                    TrackItem = { ...data }
                } else {
                    alert("Invalid Credentials");
                }
            } else {
                showTrackErrorMsg('Order Not found, Check your details');
                return;
            }
        }).then(() => {
            if (TrackItem != null) {
                setText('O_Number', TrackItem.O_Number);
                setText('S_Name', TrackItem.S_Name);
                setText('R_Name', TrackItem.R_Name);
                setText('D_Area', TrackItem.PD_Areas.split("-")[1]);
                setText('D_Point', TrackItem.PD_Points.split("-")[1]);
                setText('P_Category', TrackItem.P_Category);

                setText('date_Track', TrackItem.date);
                setText('P_Time', TrackItem.P_Time);
                setText('D_Time', TrackItem.D_Time);
                setText('D_Mode', TrackItem.DeliveryMode
                );

                setText('Track_Status', TrackItem.TrackStatus);

                show('trackingOutput');
            }
        });
    } else {
        showTrackErrorMsg('Please fill the required fields');
    }
}

function showTrackErrorMsg(msg) {
    setText('trackMsg', msg);
    show('trackMsg');
}
function setText(element, text) {
    getId(element).innerHTML = text;
}

function showOtherInput(ref) {
    if (ref.value == "Other") {
        show("otherParcelInput");
    } else {
        hide("otherParcelInput");
    }

    // ADD BOOKS COUNT MAXIMUM AND ALL

    if (ref.value == "Books/Records") {
        showOrderErrorMessage("Note: Upto 7 Books are allowed per order.");
    } else if (ref.value == "Documents/Papers") {
        showOrderErrorMessage("Note: Enclose original documents (if any) safely to avoid damage.");
    } else if (ref.value == "Electronic Gadgets") {
        showOrderErrorMessage("Note: Only small gadgets like earphones, USB drives, Power banks, Mobile phones, Chargers etc., are allowed.");
    } else if (ref.value == "Personal Accessories") {
        showOrderErrorMessage("Note: Expensive items like Gold rings/chains are not accepted.");
    } else if (ref.value == "Stationary Items") {
        showOrderErrorMessage("Note: Only small items like bunch of pen/pencils/erasers, Geometry boxes, scales etc., are allowed.");
    } else if (ref.value == "Other") {
        showOrderErrorMessage("Please mention the name or category of an item.");
    }

}

function showOrderErrorMessage(msg) {
    getId("alertMsg").innerText = msg;
    show("alertMsg");
}

function getId(element) {
    return document.getElementById(element);
}

function show(element) {
    getId(element).classList.remove("hide");
}

function hide(element) {
    getId(element).classList.add("hide");
}

function hideDelay(element, time) {
    setTimeout(() => {
        getId(element).classList.add("hide");
    }, time);
}

function checkInput(element) {
    if (getId(element).value != "") {
        return 1;
    }
}

function checkInputOption(element) {
    if (getId(element).value != "--Select--") {
        return 1;
    }
}

function checkInputArray(inputs, type = 1) {
    let count = 0;
    for (let i = 0; i < inputs.length; i++) {
        if (type == 1) {
            if (checkInput(inputs[i])) {
                count++;
            }
        } else if (type == 2) {
            if (checkInputOption(inputs[i])) {
                count++;
            }
        }
    }

    if (count == inputs.length) {
        return 1;
    }
}

function limitNumbers(input) {
    input.value = input.value.slice(0, 10);
}

function getValue(element) {
    return getId(element).value;
}

function clearValueInput(element) {
    getId(element).value = "";
}

function clearValueHTML(element) {
    getId(element).innerHTML = "";
}

function activeLink(ref) {
    removeActivelinks();
    ref.classList.add("activeLink");
}

function removeActivelinks() {
    let length = getId("navigation_Bar").children.length;
    for (let i = 0; i < length; i++) {
        getId("navigation_Bar").children[i].children[0].classList.remove("activeLink");
    }
}

function getFormattedDate() {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');      // Day with leading zero
    const month = String(today.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const year = today.getFullYear();

    return `${day}/${month}/${year}`;
}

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

function footerLinks(ref) {
    removeActivelinks();
    if (ref.innerText == "Home") {
        getId("navigation_Bar").children[0].children[0].classList.add("activeLink");
    } else if (ref.innerText == "About Us") {
        getId("navigation_Bar").children[1].children[0].classList.add("activeLink");
    } else if (ref.innerText == "We Accept") {
        getId("navigation_Bar").children[2].children[0].classList.add("activeLink");
    } else if (ref.innerText == "We Reject") {
        getId("navigation_Bar").children[3].children[0].classList.add("activeLink");
    } else if (ref.innerText == "Conditions") {
        getId("navigation_Bar").children[4].children[0].classList.add("activeLink");
    }
}
