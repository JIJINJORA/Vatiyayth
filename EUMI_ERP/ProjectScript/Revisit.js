var colorArray = ['#33ccff', '#ff66cc', '#ff9966', '#FFFF99', '#00B3E6',
    '#E6B333', '#3366E6', '#999966', '#99FF99', '#B34D4D'];
var BillFlag = 0;
var confirmInProgress = false;
var revisitFilesList = []; 
var revisitPlannedNames = [];
var currentRevisitId = 0;
var currentSavedImages = [];
var currentPId = 0;
$(document).ready(function () {
    RevisitIDLoad();
    Defaultfocus();
    DoctorLoad();
    ShiftLoad();
    $("#RevisitDate").val(CurDate);
    $("#LabelDate").text(CurDate);


    $("#btnsubmit").click(function (e) {
        $('#btnsubmit').hide();
        SaveandUpdateRevisit(1);
    });


    $("#btnsavesubmit").click(function (e) {
        BillFlag = 1;
        SaveandUpdateRevisit(1);
    });



    $("#btnlist").click(function (e) {
        $("#FromDate,#ToDate").val(CurDate);
        $("#DoctorSearch,#SearchRegNo").val('');
        $("#DoctorSearchId").val(0);
        GetRows(0, 0);
       
    });
    $("#btnnew").click(function (e) {
        formrefresh();
    });
    $("#btndelete").click(function (e) {
        if (parseInt($("#RevPrimaryId").val() || 0) != 0) {
            $('#confirm').show();
            $('#confirmOk').focus();
            $('#Confirmflag').val('Delete'); $('#ConfirmRowId').val(0);
            $('#confirmmessage').text('Do you want delete this OP-Visit?');

        }
    });
    $("#btnvisiting").click(function (e) {
        if (parseInt($("#PatientId").val() || 0) == 0) {
            warningshow('Please Select Patient', 'RegNumber');
        }
        else {
            GetPreviousVisitingDetails();
        }
    });
   

    $('#DocName').keydown(function (e) {
        var key = e.charCode ? e.charCode : e.keyCode ? e.keyCode : 0;
        if (key == 13) {
            e.preventDefault();
            $('#VisitingFees').focus();
            $('#VisitingFees').select();
        }
    });
    $('#Shift').keydown(function (e) {
        var key = e.charCode ? e.charCode : e.keyCode ? e.keyCode : 0;
        if (key == 13) {
            e.preventDefault();
            $('#PatTokenNumber').focus();
            $('#PatTokenNumber').select();
        }
    });
    $('#PatTokenNumber').keydown(function (e) {
        var key = e.charCode ? e.charCode : e.keyCode ? e.keyCode : 0;
        if (key == 13) {
            e.preventDefault();
            $('#btnsubmit').focus();
        }
    });
    $('.enterflow').keydown(function (e) {
        var key = e.charCode ? e.charCode : e.keyCode ? e.keyCode : 0;
        if (key == 13) {
            e.preventDefault();
            var inputs = $(this).closest('form').find(':input:enabled');
            inputs.eq(inputs.index(this) + 1).focus();
            inputs.eq(inputs.index(this) + 1).select();
        }

    });
    $('#DetailsModal').on('shown.bs.modal', function () {
        $('#PatBP').focus().select();
    })

});


function fnPatientImageSave(RevisitId) {
    if (!revisitFilesList || revisitFilesList.length === 0) return;
    for (var i = 0; i < revisitFilesList.length; i++) {
        uploadSingleRevisitFile(revisitFilesList[i], RevisitId, i, revisitPlannedNames[i]);
    }
}

function uploadSingleRevisitFile(file, RevisitId, index, plannedName) {
    var ext = file.name.split('.').pop().toLowerCase();
    var saveName = plannedName
        ? plannedName
        : (RevisitId + '_' + Math.floor(Date.now() / 1000) + '_' + index + '.'
            + (ext === 'pdf' ? 'pdf' : 'jpeg'));

    if (ext === 'jpeg' || ext === 'jpg' || ext === 'pdf') {
        var formData = new FormData();
        formData.append("FileUpload", file, saveName);
        formData.append("ImageName", RevisitId);
        formData.append("Exten", ext === 'pdf' ? 'pdf' : 'jpeg');
        formData.append("UniqueId", RevisitId);
        formData.append("SlotIndex", index);

        $.ajax({
            type: "POST",
            url: "/Revisit/UploadPatientImageRevisit",
            data: formData,
            contentType: false,
            processData: false,
            success: function () {
                console.log("Saved: " + saveName);
            }
        });
    } else {
        // PNG/BMP/GIF → convert to JPEG
        var reader = new FileReader();
        reader.onload = function (e) {
            var img = new Image();
            img.onload = function () {
                var canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                var ctx = canvas.getContext('2d');
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0);
                canvas.toBlob(function (blob) {
                    var fd = new FormData();
                    fd.append("FileUpload", blob, saveName);
                    fd.append("ImageName", RevisitId);
                    fd.append("Exten", "jpeg");
                    fd.append("UniqueId", RevisitId);
                    fd.append("SlotIndex", index);
                    $.ajax({
                        type: "POST",
                        url: "/Revisit/UploadPatientImageRevisit",
                        data: fd,
                        contentType: false,
                        processData: false
                    });
                }, 'image/jpeg', 0.92);
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}
function DoctorLoad() {
    var Feeduration = 0;
    var data = {};                                       //dropdownbind
    data.DoctorId = 0;
    data.DeptId = ERPDeptId;
    $.ajax({
        type: "POST",
        url: "../Revisit/HMS_RevistDoctorGets",
        data: data,
        success: function (result) {
            if (result.oList.length > 0) {
                $("#DocName,#DoctorSearchId").empty()
                $("#DocName,#DoctorSearchId").append("<option value='0' Fee='0'>--Select--</option>");

                for (var i = 0; i < result.oList.length; i++) {
                    Feeduration = parseInt(result.oList[i].Status || 0);
                    $("#DocName,#DoctorSearchId").append("<option value='" + result.oList[i].DoctorId + "' Tokenprefix='" + result.oList[i].Add1 + "'   Feedur='" + Feeduration + "'   Fee='" + result.oList[i].ConsultFees + "'>" + result.oList[i].DoctorName + "</option>");
                }

            }
        }
    });
}

function RevisitIDLoad() {
    var data = {};
    data.DeptId = ERPDeptId;
    $.ajax({
        type: "POST",
        url: "../Revisit/HMSSerialNoGets",
        data: data,
        success: function (result) {
            if (result.oList.length > 0) {
                $("#CurRevId").val(result.oList[0].RevisitId);
                $("#CurRevisitId").text(result.oList[0].RevisitId);
            }
            else {
                $('#confirmff,#keyboardff').show();
                $("#RegNumber").blur();
            }
        }
    });
}

function TokenNumberLoad() {
    if ($("#DocName").val() != 0) {
        var data = {};
        data.DoctorId = $("#DocName").val();
        data.Shift = $("#Shift").val();
        data.RevisitDate = $("#RevisitDate").val();
        data.DeptId = ERPDeptId;
        $.ajax({
            type: "POST",
            url: "../Revisit/HMS_TokenNumberGets",
            data: data,
            success: function (result) {
                if (result.oList.length > 0) {
                    $("#PatTokenNumber").val(result.oList[0].TokenNumber);
                }

                if (result.oList[0].TokenNumber == '') {
                    $("#PatTokenNumber").val(1)
                }
            }
        });
    }
    else {
        $("#PatTokenNumber").val('');
    }
}
var fixedconfee = 0;
function ChangeFee() {
    var data = {};
    data.DoctorId = $("#DocName").val();
    data.PatientId = $("#PatientId").val();

    $.ajax({
        type: "POST",
        url: "../Revisit/HMS_DoctorFeegets",
        data: data,
        success: function (result) {
            $("#ConsultationFees").val(result.oList[0].ConsultFees)
            $('#PatLastVisitdayes').text(result.oList[0].FromDate + '-' + result.oList[0].ToDate)
            DDCONFEE = parseFloat(result.oList[0].ConsultFees || 0).toFixed(Decimal)
            amountfillinpopup();
            fixedconfee = parseFloat(result.oList[0].ConsultFees || 0).toFixed(Decimal)
            $("#OtherFee").val('');
        }
    });

    //debugger;
    //var FeeDuration = parseInt($("#DocName").find("option:selected").attr("feedur") || 0)

    //var D1 = ($('#LabelDate').text().split("/"));
    //var D2 = ($('#PatLastVisit').text().split("/"));

    //const oneDay = 24 * 60 * 60 * 1000; // hours*minutes*seconds*milliseconds
    //const firstDate = new Date(D1[2], D1[1], D1[0]);
    //const secondDate = new Date(D2[2], D2[1], D2[0]);

    //const diffDays = Math.round(Math.abs((firstDate - secondDate) / oneDay));

    //$('#PatLastVisitdayes').text(diffDays +' Day(s) Before')

    //if (FeeDuration < diffDays) {
    //    $("#ConsultationFees").val(parseFloat($("#DocName").find("option:selected").attr("Fee") || 0).toFixed(Decimal));
    //}
    //else {
    //    $("#ConsultationFees").val(0);
    //    $("#ConsultationFees").val(0);
    //}
}

function ShiftLoad() {
    var data = {};                                       //dropdownbind
    data.Flag = 0;
    data.DeptId = ERPDeptId;
    $.ajax({
        type: "POST",
        url: "../Revisit/HMS_ShiftGetandGets",
        data: data,
        success: function (result) {
            if (result.oList.length > 0) {
                $("#Shift").empty()
                for (var i = 0; i < result.oList.length; i++) {
                    $("#Shift").append("<option value='" + result.oList[i].Flag + "'>" + result.oList[i].Shift + "</option>");
                }
                if (result.oList[0].Status != 0) {
                    $("#PrevShift").val(result.oList[0].Status)
                    $("#Shift").val(result.oList[0].Status);
                }
            }
        }
    });
}

function Defaultfocus() {
    $("#RegNumber").focus();
}

function formrefresh() {
    HealthPop(2);
    SelectPayType();
    $('#btnsavesubmit').show();
    $("#RevisitDate").val(CurDate);
    $("#LabelDate").text(CurDate);
    $(".denull").val('');
    $(".dezero").val(0);
    $(".detextnull").text('');
    $("#IPNumber").val('');
    $("#RevPrimaryId").val(0);   // ✅ ADD THIS LINE
    if ($("#PrevShift").val() != 0) {
        $("#Shift").val($("#PrevShift").val());
    }
    $('#myImg').attr('src', "/app-assets/img/portrait/medium/avatar-m-100.jpg");
    $('#myImg').show();
    $('#revFilePreviewArea').html('').hide();
    $('#revFileCountBadge').hide().text('');
    $('#selectedImage').val('');
    revisitFilesList = [];
    revisitPlannedNames = [];
    $("#btndelete").hide();
    $("#btnsubmit").removeAttr("disabled");
    RevisitIDLoad();
    Defaultfocus();
}

function SaveandUpdateRevisit(Flag) {
    if (parseInt($('#PatientId').val() || 0) == 0) {
        warningshow('Please Select Patient', 'RegNumber');
        $('#btnsubmit').show();
    }
    else if (parseInt($('#DocName').val() || 0) == 0) {
        warningshow('Please Select Doctor', 'DocName');
        $('#btnsubmit').show();
    }
    else {
        // Skip token validation if IP Number is provided
        var ipNumber = $("#IPNumber").val().trim();
        var tokenVal = parseInt($("#PatTokenNumber").val() || 0);

        if (tokenVal == 0 && ipNumber == '') {
            $('#confirm').show();
            $('#confirmOk').focus();
            $('#Confirmflag').val('TokenZero');
            $('#ConfirmRowId').val(Flag);
            $('#confirmmessage').text('Do you want save this data without Token number?');
            $('#btnsubmit').show();
        }
        else {
            if (parseInt($("#RevPrimaryId").val() || 0) != 0) {
                if (Flag == 1) {
                    $('#confirm').show();
                    $('#confirmOk').focus();
                    $('#Confirmflag').val('Update');
                    $('#ConfirmRowId').val(Flag);
                    $('#confirmmessage').text('Do you want update this OP-Visit?');
                  
                }
                else {
                    $('#confirm').show();
                    $('#confirmOk').focus();
                    $('#Confirmflag').val('Delete');
                    $('#ConfirmRowId').val(Flag);
                    $('#confirmmessage').text('Do you want delete this OP-Visit?');
                    
                }
            }
            else {
                OKSaveandUpdateRevisit(Flag);
            }
        }
    }
}
function OKSaveandUpdateRevisit(Flag) {
    $('#btnsubmit').hide();
    sessionStorage.setItem("BSOP_PI", $("#PatientId").val());
    sessionStorage.setItem("BSOP_IP", 0);
    var data = {};
    data.RevId = $("#RevPrimaryId").val();
    console.log("Sending RevId:", data.RevId); // Must be non-zero for update
    data.RevisitId = $("#CurRevId").val();
    data.OPNumber = $("#RegNumber").val();
    data.PatientId = $("#PatientId").val();
    data.DoctorId = $("#DocName").val();
    data.VisitFees = parseFloat($("#VisitingFees").val() || 0);
    data.ConsultFees = parseFloat($("#ConsultationFees").val() || 0);
    data.OtherFees = parseFloat($("#OtherFees").val() || 0);
    data.Shift = $("#Shift").val();
    data.TokenNumber = parseInt($("#PatTokenNumber").val() || 0);
    data.Type = $('#PayType').val();
    data.Weight = $("#PatWeight").val();
    data.Height = $("#PatHeight").val();
    data.DelFlag = Flag;
    data.RevisitDate = $("#RevisitDate").val();
    data.UserId = ERPUserId;
    data.DeptId = ERPDeptId;
    data.BP = $("#PatBP").val();
    data.Temperature = $("#PatTemperature").val();
    data.Sugar = $("#PatSugar").val();
    data.Cash = parseFloat($('#revcash').val() || 0);
    data.Upi = parseFloat($('#revupi').val() || 0);
    data.Card = parseFloat($('#revcard').val() || 0);
    data.IPNumber = $("#IPNumber").val();

    // BUILD the image names to send to database
    var ts = Math.floor(Date.now() / 1000);
    revisitPlannedNames = [];
    var nameList = [];
    for (var i = 0; i < revisitFilesList.length; i++) {
        var ext = revisitFilesList[i].name.split('.').pop().toLowerCase();
        var nm = 'file_' + ts + '_' + i + '.' + (ext === 'pdf' ? 'pdf' : 'jpeg');
        revisitPlannedNames.push(nm);
        nameList.push(nm);
    }

    data.ReplaceImages = (parseInt($("#RevPrimaryId").val() || 0) !== 0 && revisitFilesList.length > 0) ? 1 : 0;
    data.ImageName = nameList.join(',');
    

    $.ajax({
        type: "POST",
        url: "../Revisit/RevisitInsertandUpdate",
        data: data,
        success: function (result) {
            confirmInProgress = false; 
            console.log("Result:", result); 
            if (result.oList.length > 0) {
                var status = result.oList[0].Status;
                var RevisitId = result.oList[0].RevisitId;
                var TokenNumber = result.oList[0].TokenNumber;
                var patientId = $("#PatientId").val();
                if (patientId && patientId > 0) {
                    fnPatientImageSave(RevisitId);
                }
                var delayInMilliseconds = 1000;
                setTimeout(function () {
                    $('#btnsubmit').show();
                }, delayInMilliseconds);
                $("#PrevShift").val(result.oList[0].Shift);
                if (status == 1 || status == 2) {
                    ShowPrintAlerts(status, RevisitId, TokenNumber);
                }
                else {
                    Showalerts(status, RevisitId, TokenNumber);
                }
            }
            else {
                // ADD THESE LINES TO SEE ERROR
                console.log("Empty result returned");
                alert("Save failed - empty result. Check browser console.");
                $('#btnsubmit').show();
            }
        },
        error: function (xhr, status, error) {
            confirmInProgress = false; 
            console.log("Ajax Error:", xhr.responseText);
            alert("Server Error: " + xhr.status + " - " + error + "\n\nDetails: " + xhr.responseText.substring(0, 500));
            $('#btnsubmit').show();
        }
    });
}

function HealthPop(flg) {
    if (flg == 0) {
        $("#DetailsModal").modal("show");
        $("#DetailsModal").appendTo("body");
    }
    else if (flg == 2) {
        $("#DetailsModal input").val('');
    }
    else if (flg == 3) {
        $("#DetailsModal").modal('hide');
        $('#btnsubmit').click();
    }
}

function GetRows(Flag, NewFlag) {
    if (NewFlag == 1) {
        swal('Todays registration', "please update via the registration form.", "warning");
        return;
    }

    var data = {};
    data.RevisitId = Flag;
    // ✅ Use direct .val() without || CurDate fallback
    // When Flag != 0 (edit mode), dates don't matter but must not be empty
    data.FromDate = $("#FromDate").val() || CurDate;
    data.ToDate = $("#ToDate").val() || CurDate;
    data.DoctorId = $("#DoctorSearchId").val() || 0;
    data.PatientId = 0;
    data.OPNumber = 0;
    data.DeptId = ERPDeptId;

    console.log("GetRows called - Flag:", Flag,
        "DeptId:", ERPDeptId,
        "Data:", JSON.stringify(data));

    $.ajax({
        type: "POST",
        url: "../Revisit/HMS_RevisitGetandGets",
        data: data,
        success: function (result) {
            console.log("Result count:", result.length);
            if (result.length > 0) {
                console.log("First row:", result[0]);
            }
            if (Flag == 0) {
                GetList(result);
            } else {
                GetRevisit(result);
            }
        },
        error: function (xhr) {
            console.log("Ajax Error:", xhr.responseText);
            alert("Error: " + xhr.status);
        }
    });
}

function closelist() {

    $("#listing").hide();
    $("#Entry").show();
    Defaultfocus();
}

function GetList(result) {
    $("#listing").show();
    $("#Entry").hide();


    disable_datatable('tbl_Revisit');
    var responseText = "<thead><tr>" +
        "<th style='align=center'>Sl#</th>" +
        "<th>Date</th>" +
        "<th>Reg No</th>" +
        "<th>OP-VisitId</th>" +
        "<th>Patient</th>" +
        "<th>Gender</th>" +
        "<th>DOB</th>" +
        "<th>Contact</th>" +
        "<th>Address</th>" +
        "<th>Doctor</th>" +
        "<th>IP Number</th>" + 
        "<th>Token</th>" +
        "<th>Shift</th>" +
        "<th >Edit</th>" +
        "<th >View</th>" +
        "</tr></thead><tbody>";
    var Newflag = 0

    console.log(result.length)
    for (var i = 0; i < result.length; i++) {
        Newflag = 0;

        
        
        var slno = parseInt(i + 1);
        responseText += '<tr>' +
            '<td align=center>' + slno + '</td>' +
            '<td>' + result[i].RevisitDate + '</td>' +
            '<td>' + result[i].OPNumber + '</td>' +
            '<td>' + result[i].RevisitId + '</td>' +
            '<td>' + result[i].PatientName + '</td>' +
            '<td>' + result[i].Gender + '</td>' +
            '<td>' + result[i].DOB + '</td>' +
            '<td>' + result[i].Contact + '</td>' +
            '<td>' + result[i].Add1 + '</td>' +
            '<td>' + result[i].DoctorName + ',' + result[i].AadharNo + '</td>' +
            '<td>' + (result[i].IPNumber > 0 ? result[i].IPNumber : '') + '</td>' +
            '<td align=center style="color:red;font-weight:bold">' + result[i].TokenNumber + '</td>' +
            '<td style="background-color:' + colorArray[result[i].Flag] + '">' + (result[i].ShiftName).substring(0, 4) + '</td>' +
            '<td onclick="GetRows(' + result[i].RevId + ',' + Newflag + ')" align=center><a>' + Editbutton + '</a></td>' +

            '<td onclick="Getdocument(' + result[i].RevisitId + ',' + Newflag +
            ',\'' + (result[i].ImageName || '') + '\')" align=center>' +
            '<a><i class="ft-eye"></i></a></td>'

            //'<td onclick="Getdocument(' + result[i].RevisitId + ',' + Newflag + ',\'' + result[i].ImageExt + '\')"align=center><a><i class="ft-eye"></i></a></td>' +
            '</tr>';
    }
    $('#tbl_Revisit').html(responseText + "</tbody><tfoot><tr>" +
        "<th> </th>" +
        "<th> </th>" +
        "<th>Reg No</th>" +
        "<th>OP-VisitId</th>" +
        "<th>Patient</th>" +
        "<th>Gender</th>" +
        "<th>DOB</th>" +
        "<th>Contact</th>" +
        "<th>Address</th>" +
        "<th>Doctor</th>" +
        "<th>IP Number</th>" + 
        "<th>Token</th>" +
        "<th>Shift</th>" +
        "<th> </th>" +        // Edit
        "<th> </th>" +        // ← ADD THIS for View
        "</tr></tfoot>");
    datatableWithsearch('tbl_Revisit');
    $("#popupdiv").hide();
}

function Getdocument(RevId, NewFlag, imageName) {
    // ✅ FIX: removed the disk-scanning fallback (GetRevisitImageFiles).
    // That fallback trusted the filesystem over the database, which meant
    // leftover/orphaned files from old bugs (or other patients who once
    // shared this same RevisitId due to a counter bug) could get shown as
    // if they belonged to this patient. The database's ImageName column is
    // now the single source of truth — if it's empty, there are no files.
    var imgarea = document.getElementById('imgarea');
    imgarea.innerHTML = '';
    $('#docFileCount').text('');
    $('#docVisitLabel').text('Visit ID: ' + RevId);
    $('#docLoadingMsg').hide();

    if (imageName && imageName.trim() !== ''
        && imageName !== 'undefined' && imageName !== 'null') {

        var fileList = imageName.split(',');
        var foundFiles = [];

        fileList.forEach(function (fname, idx) {
            fname = fname.trim();
            if (!fname) return;
            var ext = fname.split('.').pop().toLowerCase();
            foundFiles.push({
                path: '../ProjectImages/PatientImage/' + fname,
                ext: ext,
                slot: idx
            });
        });

        if (foundFiles.length > 0) {
            renderDocFiles(foundFiles);
        } else {
            showNoDocMessage(RevId);
        }
    } else {
        showNoDocMessage(RevId);
    }
}

function showNoDocMessage(RevId) {
    var imgarea = document.getElementById('imgarea');
    imgarea.innerHTML =
        '<div style="text-align:center;padding:30px;color:#999;">' +
        'No documents found for Visit ID: ' + RevId + '</div>';
    $('#docFileCount').text('0 files');
    $('#docview').modal('show');
    $('#docview').appendTo('body');
}

   

   

function renderDocFiles(files) {
    var imgarea = document.getElementById('imgarea');
    imgarea.innerHTML = '';
    $('#docFileCount').text('— ' + files.length + ' file' +
        (files.length > 1 ? 's' : '') + ' found');
    files.forEach(function (f, idx) {
        var card = document.createElement('div');
        card.style.cssText =
            'width:130px;border:1px solid #ddd;border-radius:8px;' +
            'padding:10px;text-align:center;background:#fafafa;' +
            'display:inline-block;vertical-align:top;margin:6px;';
        if (f.ext === 'pdf') {
            card.innerHTML =
                '<a href="' + f.path + '" target="_blank" style="text-decoration:none;">' +
                '<div style="width:100%;height:80px;background:#fff0f0;' +
                'border:1px solid #dc3545;border-radius:6px;display:flex;' +
                'align-items:center;justify-content:center;font-size:36px;' +
                'margin-bottom:6px;">&#128196;</div>' +
                '<div style="font-size:12px;color:#dc3545;font-weight:bold;">' +
                'File ' + (idx + 1) + '</div>' +
                '<div style="font-size:10px;color:#999;">PDF — click to open</div></a>';
        } else {
            card.innerHTML =
                '<img src="' + f.path + '?' + new Date().getTime() + '" ' +
                'style="width:100%;height:80px;object-fit:cover;border-radius:6px;' +
                'cursor:pointer;margin-bottom:6px;" ' +
                'onclick="window.open(this.src,\'_blank\')" ' +
                'onerror="this.src=\'/app-assets/img/portrait/medium/avatar-m-100.jpg\'">' +
                '<div style="font-size:12px;color:#333;font-weight:bold;">' +
                'File ' + (idx + 1) + '</div>' +
                '<div style="font-size:10px;color:#999;">' +
                f.ext.toUpperCase() + ' — click to open</div>';
        }
        imgarea.appendChild(card);
    });
    $('#docview').modal('show');
    $('#docview').appendTo('body');
}

function validateMultipleRevisit(input) {
    var allowed = ["jpg", "jpeg", "png", "bmp", "gif", "jfif", "tiff", "webp", "pdf"];
    var newFiles = input.files;

    if (!newFiles || newFiles.length === 0) return;

    // ✅ ADD new files to existing list (don't replace)
    for (var i = 0; i < newFiles.length; i++) {
        var ext = newFiles[i].name.split('.').pop().toLowerCase();
        if (allowed.indexOf(ext) === -1) {
            warningshow('Invalid file: ' + newFiles[i].name);
            continue;
        }
        // Prevent duplicate filenames
        var isDuplicate = false;
        for (var j = 0; j < revisitFilesList.length; j++) {
            if (revisitFilesList[j].name === newFiles[i].name) {
                isDuplicate = true;
                break;
            }
        }
        if (!isDuplicate) {
            revisitFilesList.push(newFiles[i]);
        }
    }

    // ✅ Reset input so same file can be re-selected after removal
    input.value = '';

    renderRevisitFilePreviews();
}

function renderRevisitFilePreviews() {
    var preview = document.getElementById('revFilePreviewArea');

    // Reset display
    preview.innerHTML = '';
    $('#myImg').hide();
    $('#revFileCountBadge').hide().text('');

    if (revisitFilesList.length === 0) {
        preview.style.display = 'none';
        $('#myImg').show().attr('src', '/app-assets/img/portrait/medium/avatar-m-100.jpg');
        return;
    }

    // Style preview area
    preview.style.cssText =
        'width:100%;margin-top:5px;max-height:130px;overflow-y:auto;' +
        'border:1px solid #ccc;border-radius:4px;display:flex;' +
        'flex-wrap:wrap;padding:5px;background:#fff;box-sizing:border-box;';

    // Show badge
    $('#revFileCountBadge')
        .text('📎 ' + revisitFilesList.length + ' file' +
            (revisitFilesList.length > 1 ? 's' : '') + ' selected')
        .css({
            'display': 'block',
            'background': '#28a745',
            'color': 'white',
            'text-align': 'center',
            'padding': '4px 8px',
            'border-radius': '4px',
            'margin-top': '3px',
            'font-size': '13px',
            'font-weight': 'bold'
        });

    // Build thumbnails with ✕ remove button
    revisitFilesList.forEach(function (file, index) {
        var ext = file.name.split('.').pop().toLowerCase();
        var item = document.createElement('div');
        item.style.cssText =
            'position:relative;display:inline-block;margin:4px;' +
            'text-align:center;font-size:11px;vertical-align:top;width:65px;';

        // ✅ REMOVE BUTTON (✕)
        var removeBtn = document.createElement('span');
        removeBtn.innerHTML = '✕';
        removeBtn.style.cssText =
            'position:absolute;top:-5px;right:-5px;' +
            'background:#dc3545;color:white;border-radius:50%;' +
            'width:16px;height:16px;font-size:10px;line-height:16px;' +
            'text-align:center;cursor:pointer;z-index:10;' +
            'font-weight:bold;display:block;';
        removeBtn.title = 'Remove file';

        (function (idx) {
            removeBtn.onclick = function (e) {
                e.stopPropagation();
                revisitFilesList.splice(idx, 1);
                renderRevisitFilePreviews();
            };
        })(index);

        item.appendChild(removeBtn);

        if (ext === 'pdf') {
            var objUrl = URL.createObjectURL(file);
            var content = document.createElement('div');
            content.innerHTML =
                '<a href="' + objUrl + '" target="_blank" ' +
                'style="text-decoration:none;display:block;">' +
                '<div style="width:55px;height:55px;background:#fff0f0;' +
                'border:1px solid #dc3545;border-radius:4px;display:flex;' +
                'align-items:center;justify-content:center;font-size:24px;' +
                'margin:0 auto;">&#128196;</div>' +
                '<small style="color:#dc3545;word-break:break-all;">' +
                file.name.substring(0, 10) +
                (file.name.length > 10 ? '...' : '') +
                '</small></a>';
            item.appendChild(content);
            preview.appendChild(item);
        } else {
            var fr = new FileReader();
            fr.onload = (function (el, fname) {
                return function (e) {
                    var content = document.createElement('div');
                    content.innerHTML =
                        '<img src="' + e.target.result + '" ' +
                        'style="width:55px;height:55px;object-fit:cover;' +
                        'border:1px solid #ccc;border-radius:4px;' +
                        'cursor:pointer;display:block;margin:0 auto;" ' +
                        'onclick="window.open(this.src,\'_blank\')">' +
                        '<small style="word-break:break-all;">' +
                        fname.substring(0, 10) +
                        (fname.length > 10 ? '...' : '') +
                        '</small>';
                    el.appendChild(content);
                };
            })(item, file.name);
            fr.readAsDataURL(file);
            preview.appendChild(item);
        }
    });
}

function GetRevisit(result) {
    if (!result || result.length === 0) {
        alert("No data found for this record.");
        return;
    }

    var r = result[0];

    console.log("Full result[0]:", JSON.stringify(r));
    console.log("PId value:", r.PId);
    console.log("RevPrimaryId will be set to:", r.PId || 0);

    // ── Map SP column names ───────────────────────────────
   
    var revId = r.RevId || r.PId || 0;
    console.log("revId resolved to:", revId);
    currentPId = revId;
    var revisitId = r.Revisit_Id || r.RevisitId || 0;
    var patientId = r.Patient_Id || r.PatientId || 0;
    var opNumber = r.OP_Number || r.OPNumber || '';
    var doctorId = r.Doctor_Id || r.DoctorId || 0;
    var visitFees = r.Visiting_Fee || r.VisitFees || 0;
    var consultFees = r.Consult_Fee || r.ConsultFees || 0;
    var otherFees = r.Other_Fee || r.OtherFees || 0;
    var ipNumber = r.IP_Number || r.IPNumber || 0;
    var revisitDate = r.VisitingDate || r.RevisitDate || '';
    var patName = r.PName || r.PatientName || '';

    // ── UI State ──────────────────────────────────────────
    $('#btnsavesubmit').hide();
    $("#listing").hide();
    $("#Entry").show();

    // ✅ HIDE all extra buttons — match Image 1 layout
    $("#btndelete").hide();
    $("#btnsubmit").show();

    // ── Visit ID fields ───────────────────────────────────
    $("#RevPrimaryId").val(revId);
    $("#CurRevId").val(revisitId);
    $("#CurRevisitId").text(revisitId);   // ← This fixes "OP-Visit ID:- 0"

    // ── Left side form fields ─────────────────────────────
    $("#RegNumber").val(opNumber);
    $("#PatientId").val(patientId);
    $("#PatName").val(patName);
    $("#IPNumber").val(ipNumber > 0 ? ipNumber : '');

    // ── Fee fields ────────────────────────────────────────
    $("#VisitingFees").val(visitFees);
    $("#ConsultationFees").val(consultFees);
    $("#OtherFees").val(otherFees);

    // ── Visit fields ──────────────────────────────────────
    $("#Shift").val(r.Shift);
    $("#PatTokenNumber").val(r.TokenNumber);
    $("#RevisitDate").val(revisitDate);
    $("#LabelDate").text(revisitDate);    // ← This fixes date showing correctly

    // ── Health fields ─────────────────────────────────────
    $("#PatWeight").val(r.Weight || 0);
    $("#PatHeight").val(r.Height || 0);
    $("#PatBP").val(r.BP || '');
    $("#PatTemperature").val(r.Temperature || '');
    $("#PatSugar").val(r.Sugar || '');

    // ── Payment fields ────────────────────────────────────
    fixedconfee = parseFloat(consultFees || 0);
    var Am = parseFloat(visitFees || 0) + parseFloat(consultFees || 0);
    DDCONFEE = parseFloat(consultFees || 0);
    DDREGFEE = parseFloat(visitFees || 0);
    $('#revtotal').val(Am.toFixed(2));
    $('#revcash').val(r.Cash || 0);
    $('#revupi').val(r.Upi || 0);
    $('#revcard').val(r.Card || 0);
    $('#PayType').val(r.Type || 1);

    // ── Load patient info panel ───────────────────────────
    var patData = {};
    patData.PatientId = patientId;
    patData.DeptId = ERPDeptId;

    $.ajax({
        type: "POST",
        url: "../Revisit/HMS_PatientSearchGet",
        data: patData,
        success: function (patResult) {
            if (patResult.oList && patResult.oList.length > 0) {
                GetPatientData(patResult.oList, 0);
                setTimeout(function () {
                    $("#DocName").val(doctorId);
                }, 300);
            }
        },
        error: function (xhr) {
            console.log("Patient load error:", xhr.responseText);
        }
    });

    $("#DocName").focus();

    // ── Load revisit document images into preview area ────────────────
    currentRevisitId = revisitId;
    var savedImageName = r.ImageName || '';
    currentSavedImages = (savedImageName && savedImageName.trim() !== ''
        && savedImageName !== 'undefined' && savedImageName !== 'null')
        ? savedImageName.split(',').map(function (f) { return f.trim(); }).filter(function (f) { return f; })
        : [];

    renderSavedRevisitFiles(currentSavedImages);
}

function Filter() {

    $("#FromDate,#ToDate").val(CurDate);
    $("#DoctorSearch,#SearchRegNo").val('');
    $("#DoctorSearchId").val(0);    
    $("#popupdiv").show();
}

function GetPreviousVisitingDetails() {
    var data = {};
    data.PatientId = $("#PatientId").val();
    data.DeptId = ERPDeptId;
    data.UserId = ERPUserId;

    $.ajax({
        type: "POST",
        url: "../Revisit/HMSPreVisitDetailGets",
        data: data,
        success: function (result) {
            $("#PatientNameMo").text($("#PatName").val());
            $("#myModal").modal("show");
            $("#myModal").appendTo("body");
            GetPreVisitList(result.oList);
        }
    });
}
function GetPreVisitList(result) {

    var Newflag = 0;

    $("#PatientNameMo").text(result.length + ' Visits')

    disable_datatable('tbl_PreRevisit');
    var responseText = "<thead><tr>" +
        "<th style='align=center'>Sl#</th>" +
        "<th>OP-Visit ID</th>" +
        "<th>Date</th>" +
        "<th>Consultant</th>" +
        //"<th>Visiting Fee</th>" +
        "<th>User</th>" +
        "<th>View</th>" +
        //"<th>Other Fee</th>" +
        //"<th>Con Fee</th>" +
        "</tr></thead><tbody>";
    for (var i = 0; i < result.length; i++) {



        var slno = parseInt(i + 1);
        responseText += '<tr>' +
            '<td align=center>' + slno + '</td>' +
            '<td>' + result[i].RevisitId + '</td>' +
            '<td>' + result[i].RevisitDate + '</td>' +
            '<td>' + result[i].DoctorName + '</td>' +
            //'<td align="right">' + parseFloat(result[i].VisitFees || 0).toFixed(Decimal) + '</td>' +

            //'<td align="right">' + parseFloat(result[i].OtherFees || 0).toFixed(Decimal) + '</td>' +
            '<td>' + result[i].Status + '</td>' +
            //'<td align="right">' + parseFloat(result[i].ConsultFees || 0).toFixed(Decimal) + '</td>' +
            '<td onclick="Getdocument(' + result[i].RevisitId + ',' + Newflag +
            ',\'' + (result[i].ImageName || '') + '\')" align=center>' +
            '<a><i class="ft-eye"></i></a></td>'

            //'<td onclick="Getdocument(' + result[i].RevisitId + ',' + Newflag + ',\'' + result[i].ImageExt + '\')"align=center><a><i class="ft-eye"></i></a></td>' +
            '</tr>';
    }
    $('#tbl_PreRevisit').html(responseText + "</tbody><tfoot><tr>" +
        "<th> </th>" +
        "<th> </th>" +
        "<th>Date</th>" +
        "<th>Consultant</th>" +
        "<th>User </th>" +
        //"<th> </th>" +
        //"<th> </th>" +
        "<th></th>" +
        "</tr></tfoot>");
    datatableWithsearch('tbl_PreRevisit');
    $("#popupdiv").hide();
}
function ngOnDestroy() {
    $("#myModal").modal("hide");
    $("body>#EditModal").remove();
}

function ClearPatData() {
    $('.detextnull').text('');
    $('#PatName').val('');
    $('#PatientId').val(0);
    $('#myImg').attr('src', "/app-assets/img/portrait/medium/avatar-m-100.jpg");
}

function GetPatientData(result, Flag) {
    if (result.length > 0) {

        // ✅ FIX: fresh patient search (insert mode) must not carry over
        // a stale RevPrimaryId left behind from a previously loaded Edit.
        if (Flag == 1) {
            $("#RevPrimaryId").val(0);
        }

        var age = AgeCalculation(result[0].DOB);
        var CurrentAge = '';
        if (age.years < 10) {
            if (age.years > 1) yearString = " Years";
            else yearString = " Year";
            if (age.months > 1) monthString = " Months";
            else monthString = " Month";
            if (age.days > 1) dayString = " Days";
            else dayString = " Day";
            if (age.years > 0) { CurrentAge = CurrentAge + age.years + yearString; } if (CurrentAge != '' && (age.months > 0 || age.days > 0)) { CurrentAge = CurrentAge + ', ' }
            if (age.months > 0) { CurrentAge = CurrentAge + age.months + monthString; } if (CurrentAge != '' && age.months > 0 && age.days > 0) { CurrentAge = CurrentAge + ', ' }
            if (age.days > 0) { CurrentAge = CurrentAge + age.days + dayString; }
        }
        else {
            CurrentAge = age.years + ' Years';
        }
        $("#PatientId").val(result[0].PatientId);
        $("#RegNumber").val(result[0].OPNumber);
        $("#PatName").val(result[0].PatientName);
        $("#PatAge").text(CurrentAge);
        $("#PatGender").text(result[0].Gender);
        $("#PatDOB").text(result[0].DOB);
        $("#PatBloodGrp").text(result[0].BloodGroup);
        $("#PatOccuPation").text(result[0].Occupation);
        $("#PatLastVisit").text(result[0].LastVisit);
        $("#PatDOR").text(result[0].RegDate);
        $("#PatHealthCard").text(result[0].HealthCard);
        $("#PatAadhar").text(result[0].AadharNo);
        $("#PatAdd1").text(result[0].Add1);
        $("#PatAdd2").text(result[0].Add2);
        $("#PatAdd3").text(result[0].Add3);
        $("#PatNumber").text(result[0].Contact);
        $("#RegSeries").val(result[0].OPSerName);
        $("#RegSeriesId").val(result[0].OPSerId);
        if (Flag == 1) {//insert mode
            var exists = false;
            $('#DocName option').each(function () {
                if (this.value == result[0].DoctorId) {
                    exists = true;
                    $('#DocName').val(result[0].DoctorId);
                    TokenNumberLoad();
                    ChangeFee();
                    return false;
                }
            });
        }
        var Ext = (result[0].Status).split('.').pop();
        CheckImgValid('myImg', result[0].PatientId, Ext);
    }
}

function renderSavedRevisitFiles(fileNames) {
    var preview = document.getElementById('revFilePreviewArea');
    preview.innerHTML = '';

    if (!fileNames || fileNames.length === 0) {
        preview.style.display = 'none';
        $('#revFileCountBadge').hide().text('');
        $('#myImg').show();
        return;
    }

    $('#myImg').hide();
    preview.style.cssText =
        'width:100%;margin-top:5px;max-height:130px;overflow-y:auto;' +
        'border:1px solid #ccc;border-radius:4px;display:flex;' +
        'flex-wrap:wrap;padding:5px;background:#fff;box-sizing:border-box;';

    $('#revFileCountBadge')
        .text('📎 ' + fileNames.length + ' file' + (fileNames.length > 1 ? 's' : '') + ' (saved)')
        .css({
            'display': 'block', 'background': '#17a2b8', 'color': 'white',
            'text-align': 'center', 'padding': '4px 8px', 'border-radius': '4px',
            'margin-top': '3px', 'font-size': '13px', 'font-weight': 'bold'
        });

    fileNames.forEach(function (fname, idx) {
        var ext = fname.split('.').pop().toLowerCase();
        var path = '../ProjectImages/PatientImage/' + fname;

        var item = document.createElement('div');
        item.style.cssText =
            'position:relative;display:inline-block;margin:4px;text-align:center;' +
            'font-size:11px;vertical-align:top;width:65px;';

        // ✕ delete button — ADMIN ONLY (matches Registration page convention)
        if (parseInt(ERPUserId) == 3) {
            var removeBtn = document.createElement('span');
            removeBtn.innerHTML = '✕';
            removeBtn.title = 'Delete this file';
            removeBtn.style.cssText =
                'position:absolute;top:-5px;right:-5px;background:#dc3545;color:white;' +
                'border-radius:50%;width:16px;height:16px;font-size:10px;line-height:16px;' +
                'text-align:center;cursor:pointer;z-index:10;font-weight:bold;';
            removeBtn.onclick = (function (fn) {
                return function (e) {
                    e.stopPropagation();
                    confirmDeleteRevisitFile(fn);
                };
            })(fname);
            item.appendChild(removeBtn);
        }

        var content = document.createElement('div');
    // ... rest of the function unchanged (PDF/image content block)
        if (ext === 'pdf') {
            content.innerHTML =
                '<a href="' + path + '" target="_blank" style="text-decoration:none;display:block;">' +
                '<div style="width:55px;height:55px;background:#fff0f0;border:1px solid #dc3545;' +
                'border-radius:4px;display:flex;align-items:center;justify-content:center;' +
                'font-size:24px;margin:0 auto;">&#128196;</div>' +
                '<small style="color:#dc3545;">File ' + (idx + 1) + '</small></a>';
        } else {
            content.innerHTML =
                '<img src="' + path + '?' + new Date().getTime() + '" ' +
                'style="width:55px;height:55px;object-fit:cover;border:1px solid #ccc;' +
                'border-radius:4px;cursor:pointer;display:block;margin:0 auto;" ' +
                'onclick="window.open(this.src,\'_blank\')" ' +
                'onerror="this.src=\'/app-assets/img/portrait/medium/avatar-m-100.jpg\'">' +
                '<small>File ' + (idx + 1) + '</small>';
        }
        item.appendChild(content);
        preview.appendChild(item);
    });

    preview.style.display = 'flex';
}

function confirmDeleteRevisitFile(fileName) {
    swal({
        title: 'Delete this file?',
        text:  'This File will be permanently removed.Do You Want To Delete It',
        icon: 'warning',
        dangerMode: true,
        buttons: {
            cancel: "Cancel",
            confirm: { text: "Yes, delete it", value: true, className: "btn-danger" }
        }
    }).then(function (willDelete) {
        if (willDelete) {
            doDeleteRevisitFile(fileName);
        }
    });
}

function doDeleteRevisitFile(fileName) {
    $.ajax({
        type: "POST",
        url: "../Revisit/DeleteRevisitFile",
        data: { RevisitId: currentPId, FileName: fileName, UserId: ERPUserId },  // ✅ changed currentRevisitId → currentPId
        success: function (result) {
            if (result.success) {
                currentSavedImages = currentSavedImages.filter(function (f) { return f !== fileName; });
                renderSavedRevisitFiles(currentSavedImages);
                swal('Deleted!', 'The file has been removed.', 'success');
            } else {
                swal('Error', result.message || 'Could not delete file', 'error');
            }
        },
        error: function (xhr) {
            swal('Error', 'Server error: ' + xhr.status, 'error');
        }
    });
}



function CheckImgValid(Id, RegId, Ext) {
    var d = new Date();
    $.ajax({
        url: "../ProjectImages/PatientImage/" + RegId + "." + Ext,
        type: 'HEAD',
        error: function () {
            $('#' + Id).attr('src', "/app-assets/img/portrait/medium/avatar-m-100.jpg");
        },
        success: function () {
            $('#' + Id).attr('src', "../ProjectImages/PatientImage/" + RegId + "." + Ext + "?" + d.getSeconds());
        }
    });
}
function ConfirmboxResult(Result, status, rowid) {
    if (confirmInProgress) {
        $('#confirm').fadeOut();
        return;
    }

    if (Result == 'true' && status == 'TokenZero') {
        confirmInProgress = true;
        OKSaveandUpdateRevisit(rowid);
    }
    else if (Result == 'true' && status == 'Update') {
        confirmInProgress = true;
        OKSaveandUpdateRevisit(rowid);
    }
    else if (Result == 'true' && status == 'Delete') {
        confirmInProgress = true;
        OKSaveandUpdateRevisit(rowid);
    }
    $('#confirm').fadeOut();
}


function ShowPrintAlerts(Status, RevisitId, TokenNumber) {
    if (Status == 1) {
        window.setTimeout(function () {
            swal({
                title: 'Visit ID: ' + RevisitId + ', Token: ' + TokenNumber + ' Saved Successfully',
                //text: "Saved Successfully",
                text: "Do you want to Print?",
                icon: 'success',
                buttons: {
                    cancel: "Cancel",
                    defeat: "Print",
                    //Other: "Go to Bill",
                },
            })
                .then((value) => {
                    switch (value) {

                        case "defeat":
                            PrintRevisttype();
                            window.setTimeout(function () { formrefresh(); }, 300);
                            break;

                        case "Other":
                            window.open('../Revisit/ProcedureBill?flag=reg', '_blank');
                            formrefresh();
                            break;

                        default:
                            formrefresh();
                            break;
                    }
                });
        }, 200);
    }
    else if (Status == 2) {
        window.setTimeout(function () {
            swal({
                title: 'Visit ID: ' + RevisitId + ', Token: ' + TokenNumber + ' Updated Successfully',
                text: "Do you want to Print?",
                icon: 'success',
                buttons: {
                    cancel: "Cancel",
                    defeat: "Print",
                },
            })
                .then((value) => {
                    switch (value) {

                        case "defeat":
                            PrintRevisttype();
                            window.setTimeout(function () { formrefresh(); }, 300);
                            break;

                        default:
                            formrefresh();
                            break;
                    }
                });
        }, 200);
    }

    if (BillFlag == 1) {
        window.open('../Revisit/ProcedureBill?flag=reg', '_blank');
        BillFlag = 0;
        $('.swal-button--cancel').click();
    }

}


function PrintRevisttype() {
    if (TOKENPRINTSTSTUS == 0) {
        TokenPrint();
    }
    else {
        PrintRevist();
    }
}

var BillPtype = 0; //0--DOS 1-Lazer
function PrintRevist() {

    if (BillPtype == 1) { //LAZER PRINT
        var Rowlen = 0; var Rowcount = 5; var TotalAmount = 0;
        var TotalAmount = parseFloat($("#VisitingFees").val() || 0) + parseFloat($("#ConsultationFees").val() || 0) + parseFloat($("#OtherFees").val() || 0)
        var AmountinWords = convertNumberToWords(TotalAmount);
        var myWindow = window.open("", "", "width=1500,height=1500");

        var Age = $('#PatAge').text() + '/' + $('#PatGender').text();
        myWindow.document.write('<style type="text/css">.brdrgh{border-right:1px solid grey;} .blclr{color:#00838F} .brtd2 td{border-right:1px solid grey;} .brtd3 td{border-bottom:1px solid grey;} .txbld{font-weight:bold;font-size:20} .txbld1{font-size:15}  </style> <style type="text/css" media="print"> tfoot{display:table-footer-group;} </style> <style type="text/css" media="screen"> tfoot{ position: relative; display: block;} tr { page-break-inside: avoid }</style>');
        myWindow.document.write(PrintBG3);
        // $(ComapnydivToPrintLab).css('height', '130px'); $(ComapnydivToPrintLab).css('width', '100%');

        $(ComapnydivToPrintLab).css('height', 130); $(ComapnydivToPrintLab).css('width', 700);
        myWindow.document.write('<table width=100% ><tr ><td width=100% align=center  style=color:#008000;font-weight:bold>' + (ComapnydivToPrintLab.outerHTML) + '</td></tr>');
        myWindow.document.write('</table>');

        var TypeText = '';

        myWindow.document.write('<table width=100% ><tr ><td style="font-size:80%;font-family:tahoma;font-width:bold" align=center><u><b>REVISIT BILL</b></u></td></tr>');
        myWindow.document.write('</table>');
        myWindow.document.write('<table style="font-family:tahoma;font-size: 12px;margin-top:-15px" width=100%><tr ><td width=10% align=left ><b>RegNo#&#160;&#160; :</b></td><td colspan=4 align=left width=60%><b>' + $('#RegSeries').val() + '-' + $('#RegNumber').val() + '</b></td><td width=10%>Date&#160;&#160;&#160;  </td><td  colspn=2 width=20% >:' + $('#RevisitDate').val() + '-' + $('#RevisitTime').text() + '</td></tr>');
        myWindow.document.write('<tr ><td width=10% align=left >Patient:</td><td colspan=4 align=left width=60%>' + $('#PatName').val() + '</td>                                                                        <td width=10%>Age/Sex</td><td colspn=2 width=20% >:' + Age + '</td></tr>');
        myWindow.document.write('<tr ><td width=10% align=left >Doctor:</td><td colspan=4 align=left width=60%>' + $('#DocName :selected').text() + '</td>                                                            <td width=10%><b>Bill No</b></td><td colspn=2 width=20% ><b>:' + $('#CurRevisitId').text() + '</b></td></tr>');
        myWindow.document.write('<tr><td  colspan=8>&#160;</td></tr>');
        myWindow.document.write('</table>');

        myWindow.document.write('<table style=margin-top:-20px; border-collapse: collapse;font-family:tahoma;  width=100%>');

        myWindow.document.write('<tr  style="font-size: 12px;border-right:1px solid grey;border-bittom:1px solid grey;" ><td style="border-top:1px solid grey;border-bottom:1px solid grey;font-family:tahoma;">Sl#</td><td  style="border-top:1px solid grey;border-bottom:1px solid grey;font-family:tahoma;"colspan=7>Description</td><td style="border-top:1px solid grey;border-bottom:1px solid grey;font-family:tahoma;" align=right>Amount</td></tr>');

        if (parseFloat($("#VisitingFees").val() || 0) > 0) {
            Rowlen++
            myWindow.document.write('<tr><td style="font-family:tahoma;">' + Rowlen + '</td> <td  style="font-family:tahoma;"colspan=7>Visiting Fees</td><td style="font-family:tahoma;" align=right>' + addCommas(parseFloat($("#VisitingFees").val() || 0).toFixed(Decimal)) + '</td></tr>');
        }
        if (parseFloat($("#ConsultationFees").val() || 0) > 0) {
            Rowlen++
            myWindow.document.write('<tr><td style="font-family:tahoma;">' + Rowlen + '</td><td  style="font-family:tahoma;"colspan=7>Consultation Fees</td><td style="font-family:tahoma;" align=right>' + addCommas(parseFloat($("#ConsultationFees").val() || 0).toFixed(Decimal)) + '</td></tr>');
        }
        if (parseFloat($("#OtherFees").val() || 0) > 0) {
            Rowlen++
            myWindow.document.write('<tr><td style="font-family:tahoma;">' + Rowlen + '</td><td  style="font-family:tahoma;"colspan=7>Consultation Fees</td><td style="font-family:tahoma;" align=right>' + addCommas(parseFloat($("#OtherFees").val() || 0).toFixed(Decimal)) + '</td></tr>');
        }


        for (var i = 1; i < Rowcount - Rowlen; i++) {
            myWindow.document.write('<tr><td>&#160;</td></tr>');
        }

        myWindow.document.write('<table><tr><td></td><td> ');
        var myTag = $('#DocName').find('option:selected').attr('tokenprefix');
        myWindow.document.write('<table width=100%><tr height=50px> <td style="font-family:tahoma;font-size: 20px;font-weight:bold;color:#989898" width=100%> <center>TOKEN#</center></td></tr> <tr> <td style="font-family:tahoma;font-size: 25px;font-weight:bold;border:5px solid #989898" width=100%> <center>' + myTag + '-' + $('#PatTokenNumber').val() + '</center></td ></tr> </table> ');
        myWindow.document.write(' </td ><td width=30%></td></tr ></table > ');


        myWindow.document.write('</table>');
        myWindow.document.write('<table  width=100%>');

        myWindow.document.write('<tr><td style="font-family:tahoma;font-width:bold">' + AmountinWords + 'Only' + '</td><td style="font-weight: bold;font-size: 20px;font-family:tahoma;" align=right>Net Total  :</td><td style="font-weight: bold;font-size: 20px;font-family:tahoma;" align=right >' + addCommas(parseFloat(TotalAmount).toFixed(Decimal)) + '</td></tr>');
        myWindow.document.write('<table style="font-family:tahoma;border-style: double;border-radious:5px;font-size:12px;font-weight: bold;" width=100%><tr><td align=center>SPECIALITY CONSULTATION, CASUALITY, PHARMACY, LABORATORY, ECG</td></tr><tr><td align=center>FOR OP BOOKING CALL-' + window.CompanySettingsArray.PhoneNo + '</td></tr></table>');
        myWindow.document.write('<tr><td>&#160;</td></tr>');
        //  myWindow.document.write('<table style="font-family:tahoma" width=100%><tr><td align=center> *****Thanks for Visiting us*****</td></tr></table>');
        // myWindow.document.write('</table>');

        myWindow.print();
    }
    //END LAZER PRINT


    else { //DOS PRINT

        PrintthisBillLabDotmatrix();

    }

}

function PrintthisBillLabDotmatrix() {


    // alert('')
    $('#DosPrint').html('');
    var Line = "";
    var Rowlen = 1;
    var ToT = parseFloat(parseFloat($("#VisitingFees").val() || 0) + parseFloat($("#ConsultationFees").val() || 0) || 0)
    var AmountinWords = convertNumberToWords(ToT)
    var terms = ''

    var Space = '                                                                                            ';
    var Leftalign = '';
    var Break = '--------------------------------------------------------------------'

    if ($('#txtmsg').val() == '') {
        terms = ($('#txtmsg').val() + Space).substring(0, 24)
    }
    else {
        terms = Space.substring(0, 24)
    }
    var BillType = ('OP Consultation Bill' + Space).substring(0, 15);
    var BillNo = $('#CurRevisitId').text() + Space;
    var Gend = ($.trim($('#PatGender').text()) + '/' + $('#PatAge').text() + Space);
    var Doctor = $.trim($('#DocName :selected').text()) + Space;
    var Hosp = $.trim(CompanySettingsArray.CompanyName);
    var Address = CompanySettingsArray.Address;
    var PhoneNo = CompanySettingsArray.PhoneNo;
    var Fax = CompanySettingsArray.Fax;
    var TRNNo = 'GST :' + CompanySettingsArray.TRNNo;
    var OPNo = $.trim($('#RegNumber').val()) + Space; var IPNo = '0' + Space;
    var PH = 'PH :' + PhoneNo;

    var Dash = "-----------------------------------------------------";
    var TotColumn = parseInt(Dash.length / 2);

    var Head1Length = parseInt(TotColumn / 2) - parseInt(Hosp.length / 2);
    var Head2Length = parseInt(TotColumn / 2) - parseInt(Address.length / 2);
    var Head3Length = parseInt(TotColumn / 2) - parseInt(PH.length / 2);
    var Head4Length = parseInt(TotColumn / 2) - parseInt(TRNNo.length / 2);

    Hosp = Space.substring(0, Head1Length) + Hosp.trim();
    Address = Space.substring(0, Head2Length) + Address.trim();
    PH = Space.substring(0, Head3Length) + PH.trim();
    TRNNo = Space.substring(0, Head4Length) + TRNNo.trim();

    var TypeLine = '';

    TypeLine += '<tr><td>' + Leftalign + '</td><td>' + String.fromCharCode(27) + "E" + 'No  Description                         Qty     Rate     Amount' + String.fromCharCode(27) + "F" + '</td></tr>'


    Line = "<tr><th></th></tr>";

    Line += '<tr><td>' + Leftalign + '</td><td>' + ("                " + Space).substring(0, 20) + String.fromCharCode(27) + "E" + Hosp + String.fromCharCode(27) + "F" + '       </td></tr>'

    Line += '<tr><td>' + Leftalign + '</td><td>' + ("         " + Space).substring(0, 17) + '    ' + Address + '                               </td></tr>'
    Line += '<tr><td>' + Leftalign + '</td><td>' + ("         " + Space).substring(0, 21) + PH + '                               </td></tr>'
    // Line += '<tr><td>' + Leftalign + '</td><td>' + ("         " + Space).substring(0, 21) +  TRNNo + '                               </td></tr>'
    Line += '<tr><td>' + Leftalign + '</td><td>' + Break + '</td></tr>'
    Line += '<tr><td>' + Leftalign + '</td><td>' + ("Reg No :" + $('#RegNumber').val() + Space).substring(0, 20) + '       ' + BillType + '    Bill No :' + BillNo + '</td></tr>'
    Line += '<tr><td>' + Leftalign + '</td><td>' + ("Patient:" + $('#PatName').val() + Space).substring(0, 20) + '              ' + '            Date    :' + $('#RevisitDate').val() + '</td></tr>'
    Line += '<tr><td>' + Leftalign + '</td><td>' + ("Doctor :" + Doctor + Space).substring(0, 30) + '              ' + '</td></tr>'
    // Line += '<tr><td>' + Leftalign + '</td><td>' + ("OP#    :" + OPNo).substring(0, 20) + String.fromCharCode(27) + '              ' + String.fromCharCode(27) + 'IP#         :' + IPNo + '</td></tr>'
    Line += '<tr><td>' + Leftalign + '</td><td>' + Break + '</td></tr>'
    Line += TypeLine;
    Line += '<tr><td>' + Leftalign + '</td><td>' + Break + '</td></tr>'
    var Adv = 0; var RowCo = Rowlen;

    Department = '';

    if (parseFloat($("#VisitingFees").val() || 0) > 0) {
        Rowlen++
        TestAmount = parseFloat($("#VisitingFees").val() || 0).toFixed(2)
        TestAmount = String(TestAmount).substring(TestAmount.length - 10);
        //myWindow.document.write('<tr><td style="font-family:tahoma;">' + Rowlen + '</td> <td  style="font-family:tahoma;"colspan=7>Visiting Fees</td><td style="font-family:tahoma;" align=right>' + addCommas(parseFloat($("#VisitingFees").val() || 0).toFixed(Decimal)) + '</td></tr>');
        Line += '<tr><td>' + Leftalign + '</td><td>' + '' + (Rowlen - 1) + '   ' + Department.substring(0, 18) + 'Visiting Fees                                                                                                       '.substring(0, 55) + " " + TestAmount + '</td></tr>';

    }
    if (parseFloat($("#ConsultationFees").val() || 0) > 0) {
        Rowlen++
        TestAmount = parseFloat($("#ConsultationFees").val() || 0).toFixed(2)
        TestAmount = String(TestAmount).substring(TestAmount.length - 10);
        //  myWindow.document.write('<tr><td style="font-family:tahoma;">' + Rowlen + '</td><td  style="font-family:tahoma;"colspan=7>Consultation Fees</td><td style="font-family:tahoma;" align=right>' + addCommas(parseFloat($("#ConsultationFees").val() || 0).toFixed(Decimal)) + '</td></tr>');
        Line += '<tr><td>' + Leftalign + '</td><td>' + '' + (Rowlen - 1) + '   ' + Department.substring(0, 18) + 'Consultation Fees                                                                                                    '.substring(0, 55) + " " + TestAmount + '</td></tr>';


    }
    if (parseFloat($("#OtherFees").val() || 0) > 0) {
        Rowlen++
        // myWindow.document.write('<tr><td style="font-family:tahoma;">' + Rowlen + '</td><td  style="font-family:tahoma;"colspan=7>Consultation Fees</td><td style="font-family:tahoma;" align=right>' + addCommas(parseFloat($("#OtherFees").val() || 0).toFixed(Decimal)) + '</td></tr>');
        // Line += '<tr><td>' + Leftalign + '</td><td>' + '' + i + '   ' + Department.substring(0, 18) + TestName.substring(0, 42) + " " + TestAmount + '</td></tr>';


    }


    // alert(Line)
    for (var i = 0; i < 5 - RowCo; i++) {
        Line += '<tr><td>.</td></tr>';
    }
    Line += '<tr><td>' + Leftalign + '</td><td>' + Break + '</td></tr>'
    var LineAL = '<tr><td>' + Leftalign + '</td><td>' + Break + '</td></tr>'

    Leftalign = '                                             ';

    var Disamount = parseFloat($('#DiscAmt').val() || 0)





    var TotalLine1 = String.fromCharCode(27) + "E" + '   Total :' + (Leftalign + ToT.toFixed(2)).substring((Leftalign + ToT.toFixed(2)).length - 10) + String.fromCharCode(27) + "F";
    var Spliter = '----------------------'

    Line += '<tr><td>' + (AmountinWords + ' Only' + Leftalign).substring(0, Leftalign.length - 1) + '</td><td>' + TotalLine1 + '</td></tr>'
    Line += '<tr><td>' + LineAL + '</td></tr>'

    Line += '<tr><td>.</td></tr><tr><td>.</td></tr>'
    Line += '<tr><td>.</td></tr><tr><td>.</td></tr>'
    Line += '<tr><td>.</td></tr><tr><td>.</td></tr>'
    Line += '<tr><td>.</td></tr><tr><td>.</td></tr>'
    Line += '<tr><td>.</td></tr><tr><td>.</td></tr>'
    Line += '<tr><td>.</td></tr><tr><td>.</td></tr>'
    Line += '<tr><td>.</td></tr><tr><td>.</td></tr>'
    Line += '<tr><td>.</td></tr><tr><td>.</td></tr>'
    //alert(Line)

    $('#DosPrint').append(Line);
    PrintDosPrintLab();

}

function prepCSVRow(arr, columnCount, initial) {
    var row = ''; // this will hold data
    var delimeter = ''; // data slice separator, in excel it's `;`, in usual CSv it's `,`
    var newLine = '\r\n'; // newline separator for CSV row
    function splitArray(_arr, _count) {
        var splitted = [];
        var result = [];
        _arr.forEach(function (item, idx) {
            if ((idx + 1) % _count === 0) {
                splitted.push(item);
                result.push(splitted);
                splitted = [];
            } else {
                splitted.push(item);
            }
        });
        return result;
    }
    var plainArr = splitArray(arr, columnCount);
    plainArr.forEach(function (arrItem) {
        arrItem.forEach(function (item, idx) {
            row += item + ((idx + 1) === arrItem.length ? '' : delimeter);
        });
        row += newLine;
    });
    return initial + row;
}

function PrintDosPrintLab() {

    var titles = [];
    var data = [];
    $('.dataTableprint th').each(function () {
        titles.push($(this).text());
    });
    $('.dataTableprint tr').each(function () {
        data.push($(this).text());
    });
    var CSVString = prepCSVRow(titles, titles.length, '');
    CSVString = prepCSVRow(data, titles.length, CSVString);
    var downloadLink = document.createElement("a");
    var blob = new Blob(["\ufeff", CSVString]);
    var url = URL.createObjectURL(blob);
    downloadLink.href = url;
    downloadLink.download = 'printbill' + ".txt";
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    //$('#DosPrint').html('');
}



function PrintPatient() {


    var Rowlen = 0; var Rowcount = 10; var TotalAmount = 0;
    var TotalAmount = parseFloat($("#VisitingFees").val() || 0) + parseFloat($("#ConsultationFees").val() || 0) + parseFloat($("#OtherFees").val() || 0)
    var AmountinWords = convertNumberToWords(TotalAmount);
    var myWindow = window.open("", "", "width=1500,height=1500");

    var Age = $('#PatAge').text() + '/' + $('#PatGender').text();
    myWindow.document.write('<style type="text/css">.brdrgh{border-right:1px solid grey;} .blclr{color:#00838F} .brtd2 td{border-right:1px solid grey;} .brtd3 td{border-bottom:1px solid grey;} .txbld{font-weight:bold;font-size:20} .txbld1{font-size:15}  </style> <style type="text/css" media="print"> tfoot{display:table-footer-group;} </style> <style type="text/css" media="screen"> tfoot{ position: relative; display: block;} tr { page-break-inside: avoid }</style>');
    myWindow.document.write(PrintBG3);
    // $(ComapnydivToPrintLab).css('height', '130px'); $(ComapnydivToPrintLab).css('width', '100%');

    $(ComapnydivToPrintLab).css('height', 130); $(ComapnydivToPrintLab).css('width', 700);
    myWindow.document.write('<table width=100% ><tr ><td width=100% align=center  style=color:#008000;font-weight:bold>' + (ComapnydivToPrintLab.outerHTML) + '</td></tr>');
    myWindow.document.write('</table>');

    var TypeText = '';

    myWindow.document.write('<table width=100% ><tr ><td style="font-size:80%;font-family:tahoma;font-width:bold" align=center><u><b>Patient Sheet</b></u></td></tr>');
    myWindow.document.write('</table>');
    myWindow.document.write('<table style="font-family:tahoma;font-size: 12px;margin-top:-15px" width=100%><tr ><td width=10% align=left ><b>RegNo#&#160;&#160; :</b></td><td colspan=4 align=left width=60%><b>' + $('#RegSeries').val() + '-' + $('#RegNumber').val() + '</b></td><td width=10%>Date&#160;&#160;&#160;  </td><td  colspn=2 width=20% >:' + $('#RevisitDate').val() + '-' + $('#RevisitTime').text() + '</td></tr>');
    myWindow.document.write('<tr ><td width=10% align=left >Patient:</td><td colspan=4 align=left width=60%>' + $('#PatName').val() + '</td>                                                                        <td width=10%>Age/Sex</td><td colspn=2 width=20% >:' + Age + '</td></tr>');
    myWindow.document.write('<tr ><td width=10% align=left >Doctor:</td><td colspan=4 align=left width=60%>' + $('#DocName :selected').text() + '</td>                                                            <td width=10%><b>Visit Id</b></td><td colspn=2 width=20% ><b>:' + $('#CurRevisitId').text() + '</b></td></tr>');
    myWindow.document.write('<tr><td  colspan=8>&#160;<hr></td></tr>');
    myWindow.document.write('</table>');


    //  myWindow.document.write('<table style="font-family:tahoma" width=100%><tr><td align=center> *****Thanks for Visiting us*****</td></tr></table>');
    // myWindow.document.write('</table>');

    myWindow.print();

}
//Show Window Alert Insert,update delete  Modify
function Showalerts(Status, RevisitId, TokenNumber) {
    if (Status == 1) {
        formrefresh();
        swal('Visit ID: ' + RevisitId + ', Token: ' + TokenNumber + '', "Saved Successfully", "success");
        $('.swal-button swal-button--confirm').focus();
    }
    else if (Status == 2) {
        formrefresh();
        swal('Visit ID: ' + RevisitId + ', Token: ' + TokenNumber + '', "Updated Successfully", "success");
        $('.swal-button swal-button--confirm').focus();

    }
    else if (Status == 3) {
        formrefresh();
        swal('Visit ID: ' + RevisitId + '', "Deleted", "error");
        $('.swal-button swal-button--confirm').focus();
    }
    else if (Status == 4) {

        swal('Previous IP of this Patient is not Discharged', "IP# : " + RevisitId, "warning");
        $('.swal-button swal-button--confirm').focus();
    }
    else {
        swal('Data Already Exists', "*Change Token Number*", "warning");
        $('.swal-button swal-button--confirm').focus();


    }

}

function isNumber(evt, selectedvalue) {
    var charCode = (evt.which) ? evt.which : event.keyCode
    $(selectedvalue).val($(selectedvalue).val().replace(/[^0-9\.]/g, ''));
    if (charCode != 8 && (charCode != 46 || $(selectedvalue).val().indexOf('.') != -1) && charCode != 13 && (charCode < 48 || charCode > 57)) {
        evt.preventDefault();
        warningshow('Digits Only')
        return false;
    }
    return true;

}

//Numeric Only Text Boxes without Decimal Point

function isNumberInt(evt, selectedvalue) {
    var charCode = (evt.which) ? evt.which : event.keyCode
    $(selectedvalue).val($(selectedvalue).val().replace(/[^0-9\.]/g, ''));
    if (charCode != 8 && charCode != 13 && (charCode < 48 || charCode > 57)) {
        evt.preventDefault();
        warningshow('Digits Only')
        return false;
    }
    return true;

}

//Show Warnig Popup right top
function warningshow(message, Id) {
    $('#popupmessage').text(message);
    $('#Warningpopup').show();
    $('#' + Id).focus();
    window.setTimeout(function () {
        $('#Warningpopup').hide();
    }, 3000);
}

//conge Lower Case letter to upper CODE and NAME
function changetoupper(Id) {
    $('#' + Id).val($('#' + Id).val().toUpperCase())
}

function datatableWithsearch(tablename, download, title, tableButtonContainerId) {

    var a = '#' + tablename + ' tfoot th'
    $(a).each(function () {
        var title = $(this).text();
        if (title != ' ')
            $(this).html('<input type="text" placeholder="Search ' + title + '" style="width:100%" />');
    });
    var table = null;
    if (download) {
        if (!title || !tableButtonContainerId) { console.log("download table need title and button container"); }

        // AddColumnSelectionButton(tableButtonContainerId, tablename)

        table = $('#' + tablename).DataTable({
            // dom: 'Bfrtip',
            dom: "<'row'<'col-sm-1'l><'col-sm-11'f>>" +
                "<'row'<'col-sm-12'tr>>" +
                "<'row'<'col-sm-1'i><'col-sm-11'p>>",
            buttons: []

        });
        new $.fn.dataTable.Buttons(table, {
            buttons: [
                {
                    extend: 'collection',
                    text: 'Export',
                    className: 'excelexport',
                    buttons: [
                        {
                            extend: 'excelHtml5',
                            title: title,
                            messageTop: 'MEDOC HMS',
                            exportOptions: { columns: ":visible" }
                        },
                        {
                            extend: 'pdfHtml5',
                            title: title,
                            messageTop: 'MEDOC HMS',
                            exportOptions: { columns: ":visible" }
                        },
                        {
                            extend: 'print',
                            title: title,
                            messageTop: 'MEDOC HMS',
                            exportOptions: { columns: ":visible" }
                        }
                    ]
                },
                'colvis'
            ]
        });
        table.buttons(0, null).container().appendTo($("#" + tableButtonContainerId));
        $("#" + tableButtonContainerId).find(".buttons-collection").addClass("btn-outline-primary mx-1").css("border-radius", "4px");

    } else if (tablename == 'tbl_Revisit') {
        table = $('#' + tablename).DataTable({
            "columnDefs": [
                { "width": "1%", "targets": 0 },
                { "width": "2%", "targets": 1 },
                { "width": "2%", "targets": 2 },
                { "width": "2%", "targets": 3 },
                { "width": "10%", "targets": 4 },
                { "width": "1%", "targets": 5 },
                { "width": "2%", "targets": 6 },
                { "width": "4%", "targets": 7 },
                { "width": "5%", "targets": 8 },
                { "width": "10%", "targets": 9 },
                { "width": "3%", "targets": 10 },
                { "width": "2%", "targets": 11 },
                { "width": "2%", "targets": 12 },
                { "width": "2%", "targets": 13, "searchable": false },
                { "width": "2%", "targets": 14, "searchable": false },
            ],
        });

        // IP Number footer — exact match
        $('input', table.column(10).footer()).on('keyup change', function () {
            table.column(10).search(
                this.value ? '^' + this.value + '$' : '',
                true, false
            ).draw();
        });

        // Override global search box
        $('#tbl_Revisit_wrapper .dataTables_filter input').off('keyup search input')
            .on('keyup search input', function () {
                var val = $.trim(this.value);
                if (val !== '' && /^\d+$/.test(val)) {
                    $.fn.dataTable.ext.search = $.fn.dataTable.ext.search.filter(
                        function (f) { return f.name !== 'ipExactSearch'; }
                    );
                    function ipExactSearch(settings, data, dataIndex) {
                        if (settings.nTable.id !== 'tbl_Revisit') return true;
                        var ipVal = data[10];
                        var opVisitId = data[3];
                        var regNo = data[2];
                        return ipVal === val ||
                            opVisitId.indexOf(val) !== -1 ||
                            regNo.indexOf(val) !== -1;
                    }
                    ipExactSearch.name = 'ipExactSearch';
                    $.fn.dataTable.ext.search.push(ipExactSearch);
                    table.draw();
                } else {
                    $.fn.dataTable.ext.search = $.fn.dataTable.ext.search.filter(
                        function (f) { return f.name !== 'ipExactSearch'; }
                    );
                    table.column(10).search('', false, false);
                    table.search(val).draw();
                }
            });
    }
    else if (tablename == 'tbl_PreRevisit') {
        table = $('#' + tablename).DataTable({
            "columnDefs": [

                { "width": "10%", "targets": 2 },
                { "width": "60%", "targets": 3 },

            ],
        });
    }
    table.columns().every(function () {
        var that = this;

        // Skip IP Number column (index 10) — it has its own exact-match handler above
        if (that.index() === 10) return;

        $('input', this.footer()).on('keyup change', function () {
            if (that.search() !== this.value) {
                that
                    .search(this.value)
                    .draw();
            }
        });
    });
    if (ExcelExport == 0) {
        $('.excelexport').hide();
    }
}




function disable_datatable(tablename, tableButtonContainerId) {
    $('#Warningpopup').fadeOut();
    if ($.fn.DataTable.isDataTable('#' + tablename)) {
        var table = $('#' + tablename).DataTable();
        table.destroy();
        if (tableButtonContainerId) { $("#" + tableButtonContainerId).empty(); }
        return;
    }
}


function GetAppointmentinfopatient(Pid, Tkno, DID) {
    debugger;
    /* alert(Pid)*/
    $('#Appointmentpp').modal('hide');
    var data = {};
    data.PatientId = Pid;
    data.DeptId = ERPDeptId;


    $.ajax({
        type: "POST",
        url: "../Revisit/HMS_PatientSearchGet",
        data: data,
        success: function (result) {
            if (result.oList.length > 0) {
                GetPatientData(result.oList, 1);
            }
        }
    });

    setTimeout(function () {
        //  alert('');
        $('#PatTokenNumber').val(Tkno);
        $('#DocName').val(DID);
    }, 2500);



}





function GetAppointment(AppointmentId) {

    $('#AppointmentId').val(AppointmentId)
    var data = {};
    data.AppointmentId = AppointmentId;

    $.ajax({
        type: "POST",
        url: "../Master/AppointmentGetandGets",
        data: data,
        success: function (result) {
            ShowAppointmentlist(result.oList);
        }

    });

}



function ShowAppointmentlist(result) {
    LabelDate = $('#LabelDate').text();

    $("#tblAppointments tbody").empty();
    var EmptyFlag = 0
    var slno = 0;
    var responseText = "<table width=100%><thead><tr><th align=center>Sl#</th><th>RegId</th><th>Name</th><th>Doctor</th><th>Date</th><th>Time</th><th>Mob.No</th><th>Tok.No</th><th>Edit</th></tr></thead><tbody>";


    for (var i = 0; i < result.length; i++) {


        if (result[i].LastName != '' && result[i].AppointmentDate == LabelDate && result[i].Status1 == 0) {
            var slno = parseInt(slno + 1);
            EmptyFlag = 1;
            responseText += '<tr><td align=center>' + slno
                + '</td><td>' + result[i].LastName
                + '</td><td>' + result[i].FirstName
                + '</td><td>' + result[i].Doctor
                + '</td><td>' + result[i].AppointmentDate
                + '</td><td>' + result[i].AppointmentTime
                + '</td><td>' + result[i].Contact
                + '</td><td>' + result[i].Branch

                + '</td><td>  <button type="button" style="width:100px"  class="btn btn-primary btn-min-width mr-1 mb-1"  onclick="GetAppointmentinfopatient(' + result[i].Status2 + ',' + parseInt(result[i].Branch || 0) + ',' + result[i].DoctorId + ')">Apply</button>'
                + '</td></tr>';
        }

    }

    $('#tblAppointments').html(responseText + '</tbody></table>');
    if (EmptyFlag == 0) {
        $('#tblAppointments').html('<table><tbody><tr><td  align=center>NO APPOINMENT DATA</td></tr></tbody></table>');

    }
}








