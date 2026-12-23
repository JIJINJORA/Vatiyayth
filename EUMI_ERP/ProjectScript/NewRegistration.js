var BloodGroup = [{ value: "A+", label: "A+", }, { value: "A-", label: "A-", },
{ value: "B+", label: "B+", }, { value: "B-", label: "B-", },
{ value: "O+", label: "O+", }, { value: "O-", label: "O-", },
{ value: "AB+", label: "AB+", }, { value: "AB-", label: "AB-", }];
var CountryId = 0; var SearchFlag = 0; var Bl = 0;

var selectedFilesList = []; // ✅ persistent file array across browses
$(document).ready(function () {
    Defaultfocus();
    ChangeFee();
    TokenLoad();
    LoadDate();
    ShiftLoad();
    OPLoad();

    DoctorLoad();

    $("#PNameSearch").keyup(function (e) {
        var key = e.charCode ? e.charCode : e.keyCode ? e.keyCode : 0;

        if (key == 13 || key == 32) {

            GetRowsInfo(1);
        }
        else if ((key == 8 || key == 46) && $.trim($("#PNameSearch").val()) == '') {

            GetRowsInfo(1);
        }
    });

    $('.nav-link').click(function (e) {
        var id = $(this).attr('id');
        if (id == 'tab2') {
            window.setTimeout(function () { $('#OtherFee').focus().select(); });
        }
        else if (id == 'tab1') { window.setTimeout(function () { $('#State').focus().select(); }); }

    });

    $("#btnsubmit").click(function (e) {
        $("#btnsubmit").prop("disabled", true);
        //$('#btnsubmit').hide();
        SaveAndUpdate(1)
    });


    $("#btnsavesubmit").click(function (e) {

        BillFlag = 1;
        SaveAndUpdate(1);
    });

    $("#TokenNo").keydown(function (e) {
        var key = e.charCode ? e.charCode : e.keyCode ? e.keyCode : 0;
        if (key == 13) {
            e.preventDefault();
            $("#btnsubmit").focus();
        }
    });
    $('.frsdwn:not(.atcmpt)').keydown(function (e) {
        var key = e.charCode ? e.charCode : e.keyCode ? e.keyCode : 0;
        if (key == 13) {
            e.preventDefault();
            var inputs = $(this).closest('form').find('.frsdwn:enabled');
            inputs.eq(inputs.index(this) + 1).focus().select();
        }
    });
    $('.frsup').keydown(function (e) {
        var key = e.charCode ? e.charCode : e.keyCode ? e.keyCode : 0;
        if (key == 13) {
            e.preventDefault();
            var inputs = $(this).closest('form').find('.frsup:enabled');
            inputs.eq(inputs.index(this) + 1).focus().select();
        }
    });
    $('#District').keydown(function (e) {
        var key = e.charCode ? e.charCode : e.keyCode ? e.keyCode : 0;
        if (key == 13) {
            e.preventDefault();
            $('#State').focus().select();
        }
    });


    $('#PhoneNo').keydown(function (e) {
        var key = e.charCode ? e.charCode : e.keyCode ? e.keyCode : 0;
        if (key == 13) {
            e.preventDefault();
            $('#FtOccupation').focus().select();
        }
    });


    $('#FatherName').keydown(function (e) {
        var key = e.charCode ? e.charCode : e.keyCode ? e.keyCode : 0;
        if (key == 13) {
            e.preventDefault();
            $('#Address1').focus().select();
        }
    });

    $('#ConsultFee').keydown(function (e) {
        var key = e.charCode ? e.charCode : e.keyCode ? e.keyCode : 0;
        if (key == 13) {
            e.preventDefault();
            $('#TokenNo').focus().select();
        }
    });
    $('#MtOccupation').keydown(function (e) {
        var key = e.charCode ? e.charCode : e.keyCode ? e.keyCode : 0;
        if (key == 13) {
            e.preventDefault();
            $('#TokenNo').focus().select();
        }
    });
    $('#PDOB').keydown(function (e) {
        var key = e.charCode ? e.charCode : e.keyCode ? e.keyCode : 0;
        if (key == 13) {
            e.preventDefault();
            $('#Age').focus().select();
        }
    });
    $('#Shift').keydown(function (e) {
        var key = e.charCode ? e.charCode : e.keyCode ? e.keyCode : 0;
        if (key == 13) {
            e.preventDefault();
            $('#TokenNo').focus().select();
        }
    });
    $("#btndelete").click(function (e) {
        $('#confirmmessage').text('Do You Want To Delete This Record?')
        $('#confirm').show();
        $('#confirmOk').focus();
    });
    $("#Doctor").on("change", function () {
        ChangeFee();
        TokenLoad();
    });
   
    GetPatientAge();
});

//conge Lower Case letter to upper CODE and NAME
function changetoupper(Id) {
    $('#' + Id).val($('#' + Id).val().toUpperCase())
}

function LoadDate() {
    $('#RegDate').daterangepicker({

        maxDate: new Date(new Date().getFullYear() + 1, new Date().getMonth(), new Date().getDate()),
        singleDatePicker: true,
        showDropdowns: true,
        locale: { format: 'DD/MM/YYYY' },
    }).val(CurDate);
    $('#PDOB').daterangepicker({

        maxDate: new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()),
        singleDatePicker: true,
        showDropdowns: true,
        locale: { format: 'DD/MM/YYYY' },
    });
    CheckEOD();
}
function CheckEOD() {
    if (EODType == 'EOD') {
        $("#RegDate").prop('disabled', true).addClass('bgclrwht');
    }
    else {
        $("#RegDate").prop('disabled', false).removeClass('bgclrwht');
    }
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
                $("#Shift").empty();
                for (var i = 0; i < result.oList.length; i++) {
                    $("#Shift").append("<option value='" + result.oList[i].Flag + "'>" + result.oList[i].Shift + "</option>");
                }
            }
        }
    });
}

function TokenLoad() {
    if ($("#Doctor").val() != 0) {
        var data = {};
        data.DoctorId = $("#Doctor").val();
        data.Shift = $("#Shift").val();
        data.RevisitDate = $("#RegDate").val();
        data.DeptId = ERPDeptId;
        $.ajax({
            type: "POST",
            url: "../Revisit/HMS_TokenNumberGets",
            data: data,
            success: function (result) {
                if (result.oList.length > 0) {
                    $("#TokenNo").val(result.oList[0].TokenNumber);
                }
            }
        });
    }
    else {
        $("#TokenNo").val('');
    }
}

function OPLoad() {
    var data = {};
    data.id = 0;
    data.DeptId = ERPDeptId;
    data.BillType = 'OP';
    $.ajax({
        type: "POST",
        url: "../Master/HMS_OPSeriesGetandGets",
        data: data,
        success: function (result) {
            $("#RegSeries").empty();
            var regFee = 0;
            for (var i = 0; i < result.oList.length; i++) {
                $("#RegSeries").append("<option value='" + result.oList[i].id + "' name='" + result.oList[i].CurrentNo + "'>" + result.oList[i].BillDescription + "</option>");
                regFee = parseFloat(result.oList[i].StartingNo || 0);
                if (i == (result.oList.length - 1)) { OPNoLoad(); }
            }
            DDREGFEE = regFee
            $('#RegFee').val(regFee)
            createQRCode();
            generatebarcode();
        }
    });
}

function OPNoLoad() {
    // ✅ Don't overwrite RegNo if editing existing patient
    if (IsEditMode) return;

    var selectedOpt = $("#RegSeries").find("option:selected");
    if (!selectedOpt.length || selectedOpt.val() === undefined) return;

    var currentNo = parseInt(selectedOpt.attr('name') || 0);
    $('#RegNo').val(currentNo + 1);
    createQRCode();
    generatebarcode();
}



function DoctorLoad() {
    var data = {};                                       //dropdownbind
    data.DoctorId = 0;
    data.DeptId = ERPDeptId;

    $.ajax({
        type: "POST",
        url: "../Revisit/HMS_RevistDoctorGets",
        data: data,
        success: function (result) {

            if (result.oList.length > 0) {

                $("#Doctor").empty();
                $("#Doctor").append("<option value='0' Fee='0'>Select</option>");

                for (var i = 0; i < result.oList.length; i++) {

                    var selected = "";

                    // Set DR. SANGAMITRA as default
                    if (result.oList[i].DoctorName == "DEMO DR") {
                        selected = "selected";
                    }

                    $("#Doctor").append(
                        "<option value='" + result.oList[i].DoctorId +
                        "' Tokenprefix='" + result.oList[i].Add1 +
                        "' Fee='" + result.oList[i].ConsultFees + "' " + selected + ">" +
                        result.oList[i].DoctorName +
                        "</option>"
                    );
                }

                // trigger change so TokenLoad() and ChangeFee() will run automatically
                $("#Doctor").trigger("change");
            }
        }
    });
}

var fixedconfee = 0;
function ChangeFee() {
    var fee = parseFloat($("#Doctor").find("option:selected").attr("Fee") || 0).toFixed(Decimal);
    $("#ConsultFee").val(fee);
    DDCONFEE = parseFloat(fee);
    fixedconfee = parseFloat(fee);
    amountfillinpopup();
}

function Defaultfocus() {
    $('#PName').focus();
}

function BloodGroupLoad() {
    Bl = 0;
    $(function () {
        $("#Bloodgroup").autocomplete({
            source: BloodGroup,
            delay: 0,
            autoFocus: true,
            focus: function (event, ui) {
                event.preventDefault();
            },
            select: function (event, ui) {
                $("#Bloodgroup").val(ui.item.label);
                Bl = 1;
                return false;
            }
        }).on('keydown', function (e) {
            if (e.which == 13 && Bl == 1) {
                $('#MobileNo').focus();
            }
        }).autocomplete("instance")._renderItem = function (ul, item) {
            return $("<li>").append("<div>" + item.label + "</div>").appendTo(ul);
        };
    });
}

function validateMultiple(input) {
    var allowedExtensions = ["jpg", "jpeg", "png", "bmp", "gif",
        "jfif", "tiff", "webp", "pdf"];
    var newFiles = input.files;

    if (!newFiles || newFiles.length === 0) return;

    // ✅ ADD new files to existing list (don't replace)
    for (var i = 0; i < newFiles.length; i++) {
        var ext = newFiles[i].name.split('.').pop().toLowerCase();
        if (allowedExtensions.indexOf(ext) === -1) {
            warningshow('Invalid file: ' + newFiles[i].name);
            continue;
        }
        // Prevent duplicate filenames
        var isDuplicate = false;
        for (var j = 0; j < selectedFilesList.length; j++) {
            if (selectedFilesList[j].name === newFiles[i].name) {
                isDuplicate = true;
                break;
            }
        }
        if (!isDuplicate) {
            selectedFilesList.push(newFiles[i]);
        }
    }

    // ✅ Reset the input so same file can be re-added if removed
    input.value = '';

    renderFilePreviews();
}

function renderFilePreviews() {
    var previewArea = document.getElementById('filePreviewArea');

    // Reset display
    previewArea.innerHTML = '';
    $('#myImg').hide();
    $('#PdfLink').hide();
    $('#fileCountBadge').hide().text('');

    if (selectedFilesList.length === 0) {
        previewArea.style.display = 'none';
        $('#myImg').show().attr('src', '../app-assets/img/NoImage.png');
        return;
    }

    // Style preview area
    previewArea.style.cssText =
        'width:100%;min-height:100px;max-height:250px;overflow-y:auto;' +
        'border:1px solid #ccc;display:flex;flex-wrap:wrap;' +
        'align-content:flex-start;padding:5px;background:#fff;box-sizing:border-box;';

    // Show badge
    var badgeEl = document.getElementById('fileCountBadge');
    badgeEl.textContent = '📎 ' + selectedFilesList.length + ' file' +
        (selectedFilesList.length > 1 ? 's' : '') + ' selected';
    badgeEl.style.cssText =
        'display:block;background:#28a745;color:white;text-align:center;' +
        'padding:4px 8px;border-radius:4px;margin-top:3px;font-size:13px;' +
        'font-weight:bold;width:100%;box-sizing:border-box;';

    // Build thumbnails
    selectedFilesList.forEach(function (file, index) {
        var ext = file.name.split('.').pop().toLowerCase();
        var item = document.createElement('div');
        item.style.cssText =
            'position:relative;display:inline-block;margin:4px;' +
            'text-align:center;font-size:11px;vertical-align:top;width:70px;';

        // ✅ REMOVE BUTTON (X)
        var removeBtn = document.createElement('span');
        removeBtn.innerHTML = '✕';
        removeBtn.style.cssText =
            'position:absolute;top:-5px;right:-5px;' +
            'background:#dc3545;color:white;border-radius:50%;' +
            'width:16px;height:16px;font-size:10px;line-height:16px;' +
            'text-align:center;cursor:pointer;z-index:10;' +
            'font-weight:bold;display:block;';
        removeBtn.title = 'Remove file';

        // Capture index in closure
        (function (idx) {
            removeBtn.onclick = function (e) {
                e.stopPropagation();
                selectedFilesList.splice(idx, 1);
                renderFilePreviews();
            };
        })(index);

        item.appendChild(removeBtn);

        if (ext === 'pdf') {
            var objUrl = URL.createObjectURL(file);
            var content = document.createElement('div');
            content.innerHTML =
                '<a href="' + objUrl + '" target="_blank" style="text-decoration:none;display:block;">' +
                '<div style="width:60px;height:60px;background:#fff0f0;border:1px solid #dc3545;' +
                'border-radius:4px;display:flex;align-items:center;justify-content:center;' +
                'font-size:26px;margin:0 auto;">📄</div>' +
                '<small style="color:#dc3545;word-break:break-all;">' +
                file.name.substring(0, 10) + (file.name.length > 10 ? '...' : '') +
                '</small></a>';
            item.appendChild(content);
            previewArea.appendChild(item);
        } else {
            var reader = new FileReader();
            reader.onload = (function (el, fname) {
                return function (e) {
                    var content = document.createElement('div');
                    content.innerHTML =
                        '<img src="' + e.target.result + '" ' +
                        'style="width:60px;height:60px;object-fit:cover;border:1px solid #ccc;' +
                        'border-radius:4px;cursor:pointer;display:block;margin:0 auto;" ' +
                        'onclick="window.open(this.src,\'_blank\')">' +
                        '<small style="word-break:break-all;">' +
                        fname.substring(0, 10) + (fname.length > 10 ? '...' : '') +
                        '</small>';
                    el.appendChild(content);
                };
            })(item, file.name);
            reader.readAsDataURL(file);
            previewArea.appendChild(item);
        }
    });
}

//first
function formrefresh() {
    IsEditMode = false;        // ✅ sync - must be first
    $('#RegId').val(0);        // ✅ sync - must be second  
    $('#ImgName').val('');

    selectedFilesList = [];    // ✅ move OUT of setTimeout

    // Only delay the visual UI reset (optional)
    $('#myImg').show().attr('src', '../app-assets/img/NoImage.png');
    $('#filePreviewArea').html('').hide();
    $('#fileCountBadge').hide().text('');
    $('#PdfLink').hide();

    DoctorLoad();
    Defaultfocus();
    SelectPayType();
    $('.form-control,#RegDate,#selectedImage').val('');
    $('#MFlag').val(0);
    $('#btnsavesubmit').show();
    $('#btnsubmit').show();
    LoadDate();
    $('#btndelete,#btnprint,#btntoken,#printId,#btnsticker,#printpresId').hide();
    $("#RegSeries").prop("disabled", true);
    $('select').each((i, item) => {
        var $item = $(item);
        $item.val($item.find('option:first').val());
    });
    OPLoad();
    PatientSearch(1);
    Bl = 0;
    $('#snapbutton,#snap1,#CamDiv').hide();
    createQRCode();
    generatebarcode();
    CheckEOD();
}

function ClearData(flg) {
    if (flg == 0) {
        $('.form-control:not(.notclr),#RegDate,#selectedImage').val(''); $('#MFlag').val(0);
        $('#myImg').attr('src', "../app-assets/img/NoImage.png");
        $('select').each((i, item) => {
            var $item = $(item);
            $item.val($item.find('option:first').val());
        });


        $('#btnRevisit').hide();
    }

}

function ConfirmboxResult(Result, status, rowid) {
    if (Result == 'true' && status == 'Search') {
        formrefresh();
        PatientSearch(0);
    }
    else if (Result == 'true' && status == 'MobileDupe') {
        SaveAndUpdate(3);
    }
    else if (Result == 'true' && status == 'Clear') {
        formrefresh();
    }
    else if (Result == 'true') {
        SaveAndUpdate(0);
    }
    $('#confirm').fadeOut();
}

function ConfirmOperation(flg) {
    if (flg == 'Clear' && parseInt(ERPUserId) != 3) {
        warningshow('You Do Not Have Permission To Clear This Record', 'PName');
        return;
    }
    if ((flg == 'Search' || flg == 'Clear') && ($.trim($('#PName').val()) || $.trim($('#MobileNo').val()))) {
        $('#Confirmflag').val(flg);
        var msg = '';
        msg = 'Data Will be Lost!Do You Want To Continue?';
        $('#confirmmessage').text(msg);
        $('#confirm').show();
        $('#confirmOk').focus();
    }
    else if (flg == 'Search') {
        formrefresh();
        PatientSearch(0);
    }
    else if (flg == 'Clear') {
        formrefresh();
    }
}

function PatientSearch(flag) {
    if (flag == 0)           //Search Patient
    {
        $('#Searchcode').show().focus();
        $("#Searcdiv").hide();
        $('#btnsubmit,#btnlist').hide();
    }
    else if (flag == 1) {
        $('#Searchcode').hide();
        $("#Searcdiv").show();
        $('#btnRevisit').hide();
        $('#btnsubmit,#btnlist').show();
    }
}


function LoadRegNumber() {
    $("#Searchcode").autocomplete({
        delay: 0,
        minLength: 0,
        source: function (request, response) {

            ClearData(0);

            var data = {};
            data.PatientName = $("#Searchcode").val();
            data.DeptId = ERPDeptId;
            $.ajax({
                url: '../Revisit/HMS_PatientSearchRegistration',
                type: "POST",
                data: data,
                dataType: "json",
                success: function (data) {
                    response($.map(data, function (item) {
                        return ({
                            ColCount: '3RR',
                            label: item.OPSerName + ' - ' + item.OPNumber,
                            label1: item.PatientName,
                            label2: item.Add1,
                            label3: item.Add2,
                            label4: item.Contact,
                            PatientId: item.PatientId,
                            DOB: item.DOB,
                            Contact: item.Contact,
                            OPNumber: item.OPNumber,
                            PatientName: item.PatientName,
                            headers: ["RegNo", "Patient", "Guardian", "Address", "Mobile"]
                        })
                    }));
                }
            })
        },
        autoFocus: true,

        select: function (event, ui) {
            GetRows(ui.item.PatientId, 1);

        },

    });
}

//first
var REVID = 0;

var IsEditMode = false;

function SaveAndUpdate(flag) {
    console.log('RegId:', $('#RegId').val(), 'IsEditMode:', IsEditMode, 'flag:', flag);
    var fname = '';
    var delfl;

    // ✅ FIX: Only use selectedFilesList (new files being uploaded)
    if (selectedFilesList && selectedFilesList.length > 0) {
        var extList = [];
        var ts = Math.floor(Date.now() / 1000); // Unix timestamp in seconds
        for (var i = 0; i < selectedFilesList.length; i++) {
            var ext = selectedFilesList[i].name.split('.').pop().toLowerCase();
            extList.push('file_' + ts + '_' + i + '.' + (ext === 'pdf' ? 'pdf' : 'jpeg'));
        }
        fname = extList.join(',');
    }

    if (fname === '' && parseInt($('#RegId').val() || 0) > 0) {
        fname = $('#ImgName').val() || '';
    }

    if (($('#RegSeries').val() || 0) == 0) {
        warningshow('Please Enter the RegNo', 'RegNo');
        $('#btnsubmit').show();
    }
    else if ($.trim($('#RegNo').val() || 0) == 0) {
        warningshow('Please Enter the RegNo', 'RegNo');
        $('#btnsubmit').show();
    }

    //else if ($.trim($('#PName').val()).substring(0, 1) != $("#RegSeries option:selected").text()) {
    //    warningshow('Please Select Valid Series(Starting letter Of Name', 'RegSeries');
    //}


    else if ($.trim($('#PName').val()) == "") {
        warningshow('Please Enter the Name', 'PName');
        $('#btnsubmit').show();
    }

    else if (($.trim($("#Bloodgroup").val()) != '') && (Bl == 0))
    { warningshow('Please Select a valid Blood Group', 'Bloodgroup'); $('#btnsubmit').removeAttr("disabled"); }
    else if (($('#Age').val() == '') && ($('#Age1').val() == '') && ($('#Age2').val() == '')) {
        warningshow('Please Select the DOB', 'PDOB');
        $('#btnsubmit').show();
    }
    else if ($.trim($('#MobileNo').val()) == "") {
        warningshow('Please Enter the MobileNo', 'MobileNo');
        $('#btnsubmit').show();
    }
    //else if ($.trim($('#Address1').val()) == '') {
    //    warningshow('Please Enter the Address', 'Address1');
    //    $('#btnsubmit').show();
    //}
    else if (($('#Doctor').val() || 0) == 0) {
        warningshow('Please Select the Doctor', 'Doctor');
        $('#btnsubmit').show();
    }

    //else if ($.trim($('#AdharNo').val()) == '') {
    //    warningshow('Please Enter AdharNo', 'AdharNo');
    //}
    //else if (Validateemail() == false) {
    //    return Validateemail();
    //    $('#btnsubmit').show();
    //}
    else {
        if (flag == 3) { $('#MFlag').val(1); }
        else { $('#MFlag').val(0); }

        if (flag == 0) { delfl = 0; }
        else { delfl = 1; }

        var Sts = 0;
        if ($('#select_status').is(':checked')) { Sts = 1; }


        var data = {};   //array
        data.RegSeries = $('#RegSeries').val();
        data.RegNo = $('#RegNo').val();
        data.PName = $('#PName').val();
        data.PGender = $('#PGender').val();
        data.Age = parseInt($('#Age').val());
        data.PDOB = $('#PDOB').val();
        data.Doctor = $('#Doctor').val();
        data.HealthCardNo = $('#HealthCardNo').val();
        data.MobileNo = $('#MobileNo').val();
        data.PhoneNo = $('#PhoneNo').val();
        data.Address1 = $('#Address1').val();
        data.Address2 = $('#Address2').val();
        data.Address3 = $('#Address3').val();
        data.AdharNo = $('#AdharNo').val();
        data.RegFee = $('#RegFee').val();
        data.ConsultFee = $('#ConsultFee').val();
        data.OtherFee = $('#OtherFee').val();
        data.TokenNo = $('#TokenNo').val();
        data.RegDate = $('#RegDate').val();
        data.Birthweight = $('#BirthWt').val();
        data.Currentweight = $('#CurrentWt').val();
        data.Bloodgroup = $('#Bloodgroup').val();
        data.Height = $('#PHeight').val();
        data.Fathersname = $('#FatherName').val();
        data.Mothersname = $('#MotherName').val();
        data.FatherOccupation = $('#FtOccupation').val();
        data.MotherOccupation = $('#MtOccupation').val();
        data.UserId = ERPUserId;
        data.DeptId = ERPDeptId;
        data.DelFlag = delfl;
        data.Status = Sts;
        //data.RegId = $('#RegId').val() || 0;
        data.RegId = (IsEditMode === true) ? (parseInt($('#RegId').val()) || 0) : 0;
        data.District = $('#District').val();
        data.State = $('#State').val();
        data.Religion = $('#Religion').val();
        data.Occupation = $('#PayType').val(); //$('#Occupation').val();
        data.EmailId = $('#EmailId').val();
        data.selectedImage = fname;
       
        // NEW: tell SP whether to replace or append
        data.ReplaceImage = (fname !== '' && IsEditMode === true && parseInt($('#RegId').val() || 0) > 0) ? 1 : 0;
        data.Country = $('#Country').val();
        data.Shift = $('#Shift').val();
        data.MFlag = $('#MFlag').val() || 0;

        data.Cash = parseFloat($('#regcash').val() || 0);
        data.Upi = parseFloat($('#regupi').val() || 0);
        data.Card = parseFloat($('#regcard').val() || 0);


        //ajax code for insert and update to master controller
        $.ajax({
            type: "POST",
            url: "../Master/HMS_NewRegistrationInsertandUpdate",
            data: data,
            success: function (result) {
                $('#btnsubmit').removeAttr("disabled");
                var status = result.oList[0].Status;
                var RegId = result.oList[0].RegId;
                var RegNo = result.oList[0].RegNo;

                REVID = result.oList[0].Revisit_Id;
                if (status == 1 || status == 2) {
                    $('#RegNo').val(RegNo);
                    $('#RegId').val(RegId);
                    generatebarcode();
                    createQRCode();
                }

                sessionStorage.setItem("BSOP_PI", RegId);
                sessionStorage.setItem("BSOP_IP", 0);
                if (status == 0) {
                    swal('Reg No ' + $('#RegSeries :selected').text() + ' - ' + RegNo + ' Already Exists', "", "warning");
                    $('.swal-button swal-button--confirm').focus();
                    $('#btnsubmit').show();

                }
                else if (status == -1) {
                    
                    swal('System error during save.', result.oList[0].ErrorMessage || 'Please try again.', 'error');
                    $('#btnsubmit').prop('disabled', false).show();
                }
                else if (status == 6) {
                    swal('Same Patient Name and Mobile Number Already Exists', "", "warning");
                    $('.swal-button swal-button--confirm').focus();
                    $('#btnsubmit').show();
                }
                else if (status == 7) {
                    $('#Confirmflag').val('MobileDupe');
                    $('#confirmmessage').text('Same Mobile Number Already Exists!Do you want to continue?');
                    $('#confirm').show();
                    $('#confirmOk').focus();
                    $('.swal-button swal-button--confirm').focus();
                }
                else {

                    if (status == 1 || status == 2) {
                        fnImageSave(fname, REVID, status);
                        //stickerPrint()
                        ShowPrintAlerts(status, RegNo)
                    }
                    else {
                        Showalerts(status, RegNo);
                    }
                }
            }
        });
    }
}
function GetRows(RegId, fl) {

    $('#LoadingSmall').show();
    $('#RegId').val(RegId);

    if (RegId == 0) {
        $("#PNameSearch").val('');
        GetRowsInfo(0);
    }
    else {
        var data = {};
        data.RegId = RegId;
        data.RegSeries = $('#RegSeries').val();
        data.RegNo = $('#RegNo').val();

        $.ajax({
            type: "POST",
            url: "../Master/HMS_RegistrationGetandGets",
            data: data,
            success: function (result) {
                try {
                    ShowRegistrationGet(result, fl);
                }
                catch (err) {
                    console.log("ShowRegistrationGet Error:", err);
                    alert("Error in ShowRegistrationGet: " + err.message);
                }
                finally {
                    $('#LoadingSmall').hide();
                }
            },
            error: function (xhr) {
                console.log(xhr.responseText);
                $('#LoadingSmall').hide();
                alert("Registration get error");
            }
        });
    }
}

function GetRowsInfo(Flag) {
    $('#LoadingSmall').show();
    if ($.trim($("#PNameSearch").val()) == '') { Flag = 0; }

    var data = {};
    data.PName = $.trim($("#PNameSearch").val());
    data.DeptId = ERPDeptId
    data.MFlag = Flag;
    $.ajax({
        type: "POST",
        url: "../Revisit/HMS_RegPatientInfo",
        data: data,
        success: function (result) {

            ShowRegistrationlist(result);

        }
    });
}

function ShowRegistrationlist(result) {
    $('#LoadingSmall').hide();
    $('#Entry').hide();
    $('#listing').show();
    $("#PNameSearch").focus();

    disable_datatable('tblRegister', 'itemListButtonPlace');

    var responseText = "<thead><tr><th align=center>Sl#</th><th >Reg.No</th><th>Date</th><th >Name</th><th >Address</th><th>Gender</th><th>DOB</th><th>MobileNo</th><th>AdharNo</th><th>Edit</th></tr></thead><tbody>";
    for (var i = 0; i < result.length; i++) {
        var slno = parseInt(i + 1);
        var Gender = '';
        if (result[i].PGender == 1)
            Gender = 'Male';
        else if (result[i].PGender == 2)
            Gender = 'Female';
        else if (result[i].PGender == 3)
            Gender = 'Others';
        responseText += '<tr><td align=center>' + slno
            + '</td><td>' + result[i].OPDescription + ' - ' + result[i].RegNo
            + '</td><td>' + result[i].RegDate
            + '</td><td>' + result[i].PName
            + '</td><td>' + result[i].Address1 + ' ' + result[i].Address2 + ' ' + result[i].Address3
            + '</td><td>' + Gender
            + '</td><td>' + result[i].PDOB
            + '</td><td>' + result[i].MobileNo
            + '</td><td>' + result[i].AdharNo
            + '</td><td onclick="GetRows(' + result[i].RegId + ',0)"  align=center>' + Editbutton
            + '</td></tr>';
    }
    $('#tblRegister').html(responseText + '</tbody><tfoot><tr><th> </th><th>Code</th><th>Date</th><th>Name</th><th>Address</th><th>Gender</th><th>DOB</th><th>MobileNo</th><th>AdharNo</th><th> </th></tr></tfoot>');
    datatableWithsearch('tblRegister', true, 'Registration', 'itemListButtonPlace');



}
//first
function ShowRegistrationGet(result, fl) {
    IsEditMode = true;
    selectedFilesList = [];
    $('#filePreviewArea').html('').hide();
    $('#fileCountBadge').hide().text('');
    $('#myImg').hide();
    $('#PdfLink').hide();

    $('#Entry').show();
    $('#listing').hide();
    $('#btnsavesubmit').hide();

    if (result[0].Status == 1)
        $('#select_status').prop('checked', true);
    else
        $('#select_status').prop('checked', false);

    REVID = result[0].Revisit_Id;
    $('#Revisit_Id').val(result[0].Revisit_Id);
    $('#RegSeries').val(result[0].RegSeries);
    $('#RegNo').val(result[0].RegNo);
    $('#PName').val(result[0].PName);
    $('#PGender').val(result[0].PGender);
    $('#Age').val(result[0].Age);
    $('#Bloodgroup').val(result[0].Bloodgroup);

    if (result[0].Bloodgroup != '') { Bl = 1; }
    else { Bl = 0; }

    $('#PDOB').val(result[0].PDOB);
    $('#Doctor').val(result[0].Doctor);

    window.setTimeout(function () {
        var doctorFee = parseFloat(
            $("#Doctor").find("option:selected").attr("Fee") || 0
        ).toFixed(Decimal);

        $("#ConsultFee").val(doctorFee);
        DDCONFEE = parseFloat(doctorFee);
        fixedconfee = parseFloat(doctorFee);
        amountfillinpopup();
    }, 400);

    $('#HealthCardNo').val(result[0].HealthCardNo);
    $('#MobileNo').val(result[0].MobileNo);
    $('#PhoneNo').val(result[0].PhoneNo);
    $('#Address1').val(result[0].Address1);
    $('#Address2').val(result[0].Address2);
    $('#Address3').val(result[0].Address3);
    $('#AdharNo').val(result[0].AdharNo);
    $('#RegFee').val(parseFloat(result[0].RegFee || 0).toFixed(Decimal));
    $('#ConsultFee').val(parseFloat(result[0].ConsultFee || 0).toFixed(Decimal));
    $('#OtherFee').val(parseFloat(result[0].OtherFee || 0).toFixed(Decimal));
    $('#TokenNo').val(result[0].TokenNo);
    $('#RegDate').val(result[0].RegDate);
    $('#District').val(result[0].District);
    $('#State').val(result[0].State);
    $('#Religion').val(result[0].Religion);
    $('#Occupation').val(result[0].Occupation);
    $('#EmailId').val(result[0].EmailId);
    $('#Country').val(result[0].Country);
    $('#Shift').val(result[0].Shift);

    $('#BirthWt').val(result[0].Birthweight);
    $('#CurrentWt').val(result[0].Currentweight);
    $('#PHeight').val(result[0].Height);
    $('#FatherName').val(result[0].Fathersname);
    $('#MotherName').val(result[0].Mothersname);
    $('#FtOccupation').val(result[0].FatherOccupation);
    $('#MtOccupation').val(result[0].MotherOccupation);

    DDCONFEE = parseFloat(result[0].ConsultFee || 0);
    DDREGFEE = parseFloat(result[0].RegFee || 0);

    var Am = parseFloat(result[0].RegFee || 0) + parseFloat(result[0].ConsultFee || 0);
    $('#regtotal').val(Am.toFixed(2));

    $('#regcash').val(result[0].Cash);
    $('#regupi').val(result[0].Upi);
    $('#regcard').val(result[0].Card);
    $('#PayType').val(result[0].Occupation);

    // ✅ handles both single AND multiple files
    var imgName = result[0].selectedImage || '';
    $('#ImgName').val(imgName);

    // Reset display first
    $('#myImg').hide();
    $('#PdfLink').hide();
    $('#filePreviewArea').html('').hide();
    $('#fileCountBadge').hide().text('');

    if (imgName != '') {
        if (imgName.indexOf(',') > -1) {
            // ── MULTIPLE FILES ──────────────────────────────────
            var fileList = imgName.split(',');

            // Show green badge
            $('#fileCountBadge')
                .text('📎 ' + fileList.length + ' file' +
                    (fileList.length > 1 ? 's' : '') + ' saved')
                .show();

            // Show preview area (flex so thumbs wrap side by side)
            var previewArea = document.getElementById('filePreviewArea');
            previewArea.style.display = 'flex';
            previewArea.style.flexWrap = 'wrap';
            previewArea.style.alignContent = 'flex-start';

            fileList.forEach(function (fname, idx) {
                fname = fname.trim();
                var fExt = fname.split('.').pop().toLowerCase();
                var item = document.createElement('div');
                item.style.cssText =
                    'display:inline-block;margin:4px;text-align:center;font-size:11px;vertical-align:top;';

                if (fExt === 'pdf') {
                    item.innerHTML =
                        '<a href="/ProjectImages/PatientImage/' + fname +
                        '" target="_blank" style="text-decoration:none;color:#c00;display:block;">' +
                        '<div style="width:60px;height:60px;background:#fff0f0;' +
                        'border:1px solid #c00;border-radius:4px;' +
                        'display:flex;align-items:center;justify-content:center;font-size:22px;">📄</div>' +
                        '<small style="color:#c00;">File ' + (idx + 1) + '</small></a>';
                } else {
                    item.innerHTML =
                        '<img src="/ProjectImages/PatientImage/' + fname +
                        '?' + new Date().getTime() +
                        '" style="width:60px;height:60px;object-fit:cover;' +
                        'border:1px solid #ccc;border-radius:4px;cursor:pointer;"' +
                        ' onclick="window.open(this.src,\'_blank\')">' +
                        '<br><small>File ' + (idx + 1) + '</small>';
                }
                previewArea.appendChild(item);
            });

        } else {
            // ── SINGLE FILE ─────────────────────────────────────
            var singleExt = imgName.split('.').pop().toLowerCase();

            // Show green badge for single file too
            $('#fileCountBadge')
                .text('📎 1 file saved')
                .show();

            if (singleExt === 'pdf') {
                $('#PdfLink')
                    .attr('href', '/ProjectImages/PatientImage/' + imgName)
                    .attr('target', '_blank')
                    .text('📄 View PDF Document')
                    .show();
            } else {
                // Show as thumbnail in preview area (consistent with multi)
                var previewArea = document.getElementById('filePreviewArea');
                previewArea.style.display = 'flex';
                previewArea.style.flexWrap = 'wrap';

                var item = document.createElement('div');
                item.style.cssText =
                    'display:inline-block;margin:4px;text-align:center;font-size:11px;vertical-align:top;';
                item.innerHTML =
                    '<img src="/ProjectImages/PatientImage/' + imgName +
                    '?' + new Date().getTime() +
                    '" style="width:60px;height:60px;object-fit:cover;' +
                    'border:1px solid #ccc;border-radius:4px;cursor:pointer;"' +
                    ' onclick="window.open(this.src,\'_blank\')">' +
                    '<br><small>File 1</small>';
                previewArea.appendChild(item);
            }
        }
    } else {
        // No files — show placeholder
        $('#myImg').attr('src', '/app-assets/img/NoImage.png').show();
    }


   
    GetPatientAge();

    if (fl == 0) {
        $('#btntoken,#printId,#btnsticker,#printpresId').show();
        $('#btnprint').prop('disabled', false);
        $('#PName').focus();

        if (parseInt(ERPUserId) == 3) {
            $('#btnsubmit').show();
            $('#btndelete').show();
            $('#btnclear').show();          // <-- admin can clear
            $('#Entry .form-control').prop('readonly', false);
            $('select').prop('disabled', false);
            $("#RegSeries").prop("disabled", true);
        } else {
            $('#btnsubmit').hide();
            $('#btndelete').hide();
            $('#btnclear').hide();          // <-- non-admin cannot clear
            $('#Entry .form-control').prop('readonly', true);
            $('select').prop('disabled', true);
            warningshow('You Do Not Have Permission To Edit This Record', 'PName');
        }
    }

    $("#btnprint,#btntoken,#printId,#btnsticker,#btnsticker,#printpresId").show();

    createQRCode();
    generatebarcode();

    $('#Entry').off('input change').on('input change', function () {
        if ($(this).val() != '') {
            $('#btnprint').prop('disabled', false);
        } else {
            $('#btnprint').prop('disabled', true);
        }
    });
}


function GetPatientAge() {
    $('#Age,#Age1,#Age2').val('');

    var dateString = document.getElementById("PDOB").value;

    // ✅ ADD THIS CHECK - exit if empty
    if (!dateString || dateString.trim() === '') return;

    var yearString = ""; var monthString = ""; var dayString = "";
    var age = AgeCalculation(dateString);

    if (age.years > 1) yearString = " Years"; else yearString = " Year";
    if (age.months > 1) monthString = " Months"; else monthString = " Month";
    if (age.days > 1) dayString = " Days"; else dayString = " Day";

    if (age.years > 0) { $('#Age').val(age.years + yearString); }
    if (age.months > 0) { $('#Age1').val(age.months + monthString); }
    if (age.days > 0) { $('#Age2').val(age.days + dayString); }

    if (dateString == CurDate) { $('#Age2').val(''); }
}




function fnImageSave(ImageName, RegId, sts) {
    var filesToUpload = selectedFilesList.slice(0);
    if (!filesToUpload || filesToUpload.length === 0) return;

    // ImageName is like "file_1716700000_0.jpeg,file_1716700000_1.jpeg"
    var nameList = ImageName ? ImageName.split(',') : [];

    for (var i = 0; i < filesToUpload.length; i++) {
        // Get the name we already built (e.g. file_1716700000_0.jpeg)
        // SP will rename file→RevisitId, so we upload with this exact name
        var plannedName = nameList[i] ? nameList[i].trim() : null;
        uploadSingleFile(filesToUpload[i], RegId, i, plannedName);
    }
}

// New helper function - uploads ONE file
function uploadSingleFile(file, RegId, index, plannedName) {
    var ext = file.name.split('.').pop().toLowerCase();

    // Use the plannedName from SaveAndUpdate (has timestamp in it)
    // e.g. "file_1716700000_0.jpeg"
    // SP will later rename file→RevisitId when saving to DB
    var saveName = plannedName
        ? plannedName
        : ('file_' + Math.floor(Date.now() / 1000) + '_' + index + '.' + (ext === 'pdf' ? 'pdf' : 'jpeg'));

    var formData = new FormData();

    if (ext === 'jpeg' || ext === 'jpg' || ext === 'pdf') {
        formData.append("FileUpload", file, saveName);
        formData.append("ImageName", RegId);
        formData.append("Exten", ext === 'pdf' ? 'pdf' : 'jpeg');
        formData.append("UniqueId", RegId);
        formData.append("SlotIndex", index); // NEW - tells server slot#

        $.ajax({
            type: "POST",
            url: "/Master/UploadPatientImage",
            data: formData,
            contentType: false,
            processData: false,
            success: function () {
                console.log("Saved: " + saveName);
            }
        });
    } else {
        // PNG/BMP → convert to JPEG first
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
                    fd.append("ImageName", RegId);
                    fd.append("Exten", "jpeg");
                    fd.append("UniqueId", RegId);
                    fd.append("SlotIndex", index);
                    $.ajax({
                        type: "POST",
                        url: "/Master/UploadPatientImage",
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
function ShowPrintAlerts(Status, RegId) {
    if (Status == 1) {
        window.setTimeout(function () {
            swal({
                title: 'Reg No. ' + $("#RegSeries option:selected").text() + '-' + RegId + ' Saved Successfully !',
                text: "Do you want to Print?",
                icon: 'success',
                buttons: {
                    cancel: "Cancel",
                    defeat: "Print",
                    // Other: "Go to Bill",
                    Presprint: "Pre-Print"

                },
            })
                .then((value) => {
                    switch (value) {

                        case "defeat":
                            PrintRegistrationData();
                            window.setTimeout(function () { formrefresh(); }, 300);
                            break;
                        case "Other":
                            window.open('../Revisit/LabBill?flag=reg', '_blank');
                            // window.open('../Revisit/ProcedureBill?flag=reg', '_blank');
                            formrefresh();
                            break;

                        case "Presprint":
                            Printprescription()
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
                title: 'Reg No. ' + RegId + ' Updated Successfully !',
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
                            PrintRegistrationData();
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

function PrintRegistrationData() {
    if (TOKENPRINTSTSTUS == 0) {
        TokenPrint()
    }
    else {
        PrintRegistration()
    }
}

function PrintRegistration() {

    var Rowlen = 0; var Rowcount = 5; var TotalAmount = 0;

    var TotalAmount = parseFloat($("#RegFee").val() || 0) + parseFloat($("#ConsultFee").val() || DDCONFEE || 0)

    var AmountinWords = convertNumberToWords(TotalAmount);
    var myWindow = window.open("", "", "width=1500,height=1500");

    var Age = $('#Age').val() + '/' + $('#PGender :selected').text();
    myWindow.document.write('<style type="text/css">.brdrgh{border-right:1px solid grey;} .blclr{color:#00838F} .brtd2 td{border-right:1px solid grey;} .brtd3 td{border-bottom:1px solid grey;} .txbld{font-weight:bold;font-size:20} .txbld1{font-size:15}  </style> <style type="text/css" media="print"> tfoot{display:table-footer-group;} </style> <style type="text/css" media="screen"> tfoot{ position: relative; display: block;} tr { page-break-inside: avoid }</style>');
    myWindow.document.write(PrintBG3);
    //$(ComapnydivToPrintLab).css('height', '130px'); $(ComapnydivToPrintLab).css('width', '100%');
    $(ComapnydivToPrintLab).css('height', 130); $(ComapnydivToPrintLab).css('width', 700);
    myWindow.document.write('<table width=100% ><tr ><td width=100% align=center  style=color:#008000;font-weight:bold>' + (ComapnydivToPrintLab.outerHTML) + '</td></tr>');
    myWindow.document.write('</table>');
    var TypeText = '';
    myWindow.document.write('<table width=100% ><tr ><td style="font-size:80%;font-family:tahoma;font-width:bold" align=center><u><b>REGISTRATION/CONSULTATION BILL</b></u></td></tr>');
    myWindow.document.write('</table>');
    myWindow.document.write('<table style="font-family:tahoma;font-size: 12px;margin-top:-15px" width=100%><tr ><td width=10% align=left ><b>RegNo#&#160;&#160; :</b></td><td colspan=4 align=left width=60%><b>' + $("#RegSeries option:selected").text() + '-' + $('#RegNo').val() + '</b></td><td width=10%>Date&#160;&#160;&#160;  </td><td  colspn=2 width=20% >:' + $('#RegDate').val() + '</td></tr>');
    myWindow.document.write('<tr ><td width=10% align=left >Patient:</td><td colspan=4 align=left width=60%>' + $('#PName').val() + '</td>                                                                        <td width=10%>Age/Sex</td><td colspn=2 width=20% >:' + Age + '</td></tr>');
    myWindow.document.write('<tr ><td width=10% align=left >Doctor:</td><td colspan=4 align=left width=60%>' + $('#Doctor :selected').text() + '</td>                                                            <td width=10%><b>Bill No</b></td><td colspn=2 width=20% ><b>:' + REVID + '</b></td></tr>');
    myWindow.document.write('<tr><td  colspan=8>&#160;</td></tr>');
    myWindow.document.write('</table>');

    myWindow.document.write('<table style=margin-top:-20px; border-collapse: collapse;font-family:tahoma;  width=100%>');

    myWindow.document.write('<tr  style="font-size: 12px;border-right:1px solid grey;border-bittom:1px solid grey;" ><td style="border-top:1px solid grey;border-bottom:1px solid grey;font-family:tahoma;">Sl#</td><td  style="border-top:1px solid grey;border-bottom:1px solid grey;font-family:tahoma;"colspan=7>Description</td><td style="border-top:1px solid grey;border-bottom:1px solid grey;font-family:tahoma;" align=right>Amount</td></tr>');

    if (parseFloat($("#RegFee").val() || 0) > 0) {
        Rowlen++
        myWindow.document.write('<tr><td style="font-family:tahoma;">' + Rowlen + '</td> <td  style="font-family:tahoma;"colspan=7>Registration Fees</td><td style="font-family:tahoma;" align=right>' + addCommas(parseFloat($("#RegFee").val() || 0).toFixed(Decimal)) + '</td></tr>');
    }
    if (parseFloat($("#ConsultFee").val() || DDCONFEE || 0) > 0) {
        Rowlen++
        myWindow.document.write('<tr><td style="font-family:tahoma;">' + Rowlen + '</td><td style="font-family:tahoma;"colspan=7>Consultation Fees</td><td style="font-family:tahoma;" align=right>' + addCommas(parseFloat($("#ConsultFee").val() || DDCONFEE || 0).toFixed(Decimal)) + '</td></tr>');
    }

    for (var i = 1; i < Rowcount - Rowlen; i++) {
        myWindow.document.write('<tr><td>&#160;</td></tr>');
    }
    myWindow.document.write('</table>');

    myWindow.document.write('<table><tr><td></td><td> ');
   
    myWindow.document.write(' </td ><td width=30%></td></tr ></table > ');

    myWindow.document.write('<table  width=100%>');
    if ($("#OtherFee").val() != 0) {
        myWindow.document.write('<tr><td></td><td style="font-weight: bold;font-size: 14px;" align=right>Disc %     :</td><td style="font-weight: bold;font-size: 14px;" align=right >' + addCommas(parseFloat($("#OtherFee").val() || 0).toFixed(Decimal)) + '</td></tr>');
        myWindow.document.write('<tr><td>This is a computer generated Bill.</td><td style="font-weight: bold;font-size: 14px;" align=right>Net Total  :</td><td style="font-weight: bold;font-size: 14px;" align=right >' + addCommas(parseFloat(TotalAmount).toFixed(Decimal)) + '</td></tr>');
    }
    else {
        myWindow.document.write('<tr><td style="font-family:tahoma;font-width:bold">' + AmountinWords + 'Only' + '</td><td style="font-weight: bold;font-size: 20px;font-family:tahoma;" align=right>Net Total  :</td><td style="font-weight: bold;font-size: 20px;font-family:tahoma;" align=right >' + addCommas(parseFloat(TotalAmount).toFixed(Decimal)) + '</td></tr>');
    }

    //myWindow.document.write('<table style="font-family:tahoma;border-style: double;border-radious:5px;font-size:12px;font-weight: bold;" width=100%><tr><td align=center>SPECIALITY CONSULTATION, CASUALITY, PHARMACY, LABORATORY, ECG</td></tr><tr><td align=center>FOR OP BOOKING CALL-' + window.CompanySettingsArray.PhoneNo + '</td></tr></table>');
    //myWindow.document.write('<tr><td>&#160;</td></tr>');

    //  myWindow.document.write('<table style="font-family:tahoma" width=100%><tr><td align=center> *****Thanks for Visiting us*****</td></tr></table>');
    //myWindow.document.write('</table>');

    myWindow.print();

}




function Printprescription() {

    var Rowlen = 0; var Rowcount = 10; var TotalAmount = 0;

    var TotalAmount = parseFloat($("#RegFee").val() || 0) + parseFloat($("#ConsultFee").val() || 0)

    var AmountinWords = convertNumberToWords(TotalAmount);
    var myWindow = window.open("", "", "width=1500,height=1500");

    var Age = $('#Age').val() + '/' + $('#PGender :selected').text();
    myWindow.document.write('<style type="text/css">.brdrgh{border-right:1px solid grey;} .blclr{color:#00838F} .brtd2 td{border-right:1px solid grey;} .brtd3 td{border-bottom:1px solid grey;} .txbld{font-weight:bold;font-size:20} .txbld1{font-size:15}  </style> <style type="text/css" media="print"> tfoot{display:table-footer-group;} </style> <style type="text/css" media="screen"> tfoot{ position: relative; display: block;} tr { page-break-inside: avoid }</style>');
    myWindow.document.write(PrintBG3);
    //$(ComapnydivToPrintLab).css('height', '130px'); $(ComapnydivToPrintLab).css('width', '100%');
    $(ComapnydivToPrintLab).css('height', 130); $(ComapnydivToPrintLab).css('width', 700);
    myWindow.document.write('<table width=100% ><tr ><td width=100% align=center  style=color:#008000;font-weight:bold>' + (ComapnydivToPrintLab.outerHTML) + '</td></tr>');
    myWindow.document.write('</table>');
    var TypeText = '';
    myWindow.document.write('<table width=100% ><tr ><td style="font-size:80%;font-family:tahoma;font-width:bold" align=center><u><b></b></u></td></tr>');
    myWindow.document.write('</table>');
    myWindow.document.write('<table style="font-family:tahoma;font-size: 12px;margin-top:-15px" width=100%><tr ><td width=10% align=left ><b>RegNo#&#160;&#160; :</b></td><td colspan=4 align=left width=60%><b>' + $("#RegSeries option:selected").text() + '-' + $('#RegNo').val() + '</b></td><td width=10%>Date&#160;&#160;&#160;  </td><td  colspn=2 width=20% >:' + $('#RegDate').val() + '</td></tr>');
    myWindow.document.write('<tr ><td width=10% align=left >Patient:</td><td colspan=4 align=left width=60%>' + $('#PName').val() + '</td>                                                                        <td width=10%>Age/Sex</td><td colspn=2 width=20% >:' + Age + '</td></tr>');
    myWindow.document.write('<tr ><td width=10% align=left >Doctor:</td><td colspan=4 align=left width=60%>' + $('#Doctor :selected').text() + '</td>                                                            <td width=10%><b>Visit Id</b></td><td colspn=2 width=20% ><b>:' + REVID + '</b></td></tr>');
    myWindow.document.write('<tr><td  colspan=8><hr/></td></tr>');
    myWindow.document.write('</table>');





    //  myWindow.document.write('<table style="font-family:tahoma" width=100%><tr><td align=center> *****Thanks for Visiting us*****</td></tr></table>');
    //myWindow.document.write('</table>');

    myWindow.print();

}






//Show Window Alert Insert,update delete  Modify
function Showalerts(Status, RegId) {
    if (Status == 1) {
        window.setTimeout(function () {
            formrefresh();
            swal('Reg No. ' + RegId + ' Saved Successfully', "", "success");
            $('.swal-button swal-button--confirm').focus();
        }, 200);
    }
    else if (Status == 2) {
        window.setTimeout(function () {
            formrefresh();
            swal('Reg No. ' + RegId + ' Updated Successfully', "", "success");
            $('.swal-button swal-button--confirm').focus();
        }, 200);
    }
    else if (Status == 3) {
        formrefresh();
        swal('Reg No. ' + RegId + ' Deleted', "", "error");
        $('.swal-button swal-button--confirm').focus();
    }
    else if (Status == 4) {
        formrefresh();
        swal('Reg No. ' + RegId + ' Cannot Deleted', "", "error");
        $('.swal-button swal-button--confirm').focus();
    }
    else if (Status == 5) {

        swal('Token no. Already taken', "Please Enter any token No", "error");
        $('.swal-button swal-button--confirm').focus();
    }
    else if (Status == 6) {
        formrefresh();
        swal('Data Transfer', "", "success");
        $('.swal-button swal-button--confirm').focus();
    }
    else {
        swal('Data Already Exists', "", "warning");
        $('.swal-button swal-button--confirm').focus();
        $('#btnsubmit').show();
    }

}

function datatableWithsearch(tablename, download, title, tableButtonContainerId) {

    var a = '#' + tablename + ' tfoot th'
    $(a).each(function () {
        var title = $(this).text();
        if (title != ' ')
            $(this).html('<input type="text" placeholder="Search ' + title + '" style="width:100%" />');

    });


    // AddColumnSelectionButton(tableButtonContainerId, tablename)

    table = $('#' + tablename).DataTable({
        // dom: 'Bfrtip',
        dom: "<'row'<'col-sm-1'l><'col-sm-11'f>>" +
            "<'row'<'col-sm-12'tr>>" +
            "<'row'<'col-sm-1'i><'col-sm-11'p>>",
        buttons: [],

        "columnDefs": [
            { "width": "5%", "targets": 0 },
            { "width": "8%", "targets": 1 },
            { "width": "20%", "targets": 2 },
            { "width": "42%", "targets": 3 },
            { "width": "5%", "targets": 4 },
            { "width": "4%", "targets": 5 },
            { "width": "8%", "targets": 6 },
            { "width": "20%", "targets": 7 },
            { "width": "8%", "targets": 8 },
            //{ "width": "5%",  "targets": 9  },
            //{ "width": "2%",  "targets": 10 },


        ],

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
                        messageTop: 'Medoo Hms',
                        exportOptions: { columns: [0, 1, 2, 3, 4, 5, 6, 7] }
                    },
                    {
                        extend: 'pdfHtml5',
                        title: title,
                        messageTop: 'Medoo Hms',
                        exportOptions: { columns: [0, 1, 2, 3, 4, 5, 6, 7] }
                    },
                    {
                        extend: 'print',
                        title: title,
                        messageTop: 'Medoo Hms',
                        exportOptions: { columns: [0, 1, 2, 3, 4, 5, 6, 7] }
                    }
                ]
            },
            'colvis'
        ]
    });
    table.buttons(0, null).container().appendTo($("#itemListButtonPlace"));
    $("#itemListButtonPlace").find(".buttons-collection").addClass("btn-outline-primary mx-1").css("border-radius", "4px");
    table.columns().every(function () {
        var that = this;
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

//Show Warnig Popup right top
function warningshow(message, Id) {
    $('#popupmessage').text(message);
    $('#Warningpopup').show();
    $('#' + Id).focus().select();
    window.setTimeout(function () {
        $('#Warningpopup').hide();
    }, 3000);
}

function closelist() {
    $('#Entry').show();
    $('#listing').hide();
    formrefresh();
}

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




//function closePop() {
//    $('#registrationpayment').modal('hide');
//}


function PaymentPop(flg) {
    $('#registrationpayment').modal('show');
    $('#registrationpayment').appendTo('body');

}

var DDCONFEE = 0, DDREGFEE = 0;
function paymethodchange() {
    debugger;

    var ptype = $('#PayType').val();
    if (ptype == 0) {
        $('#RegFee').val(0)
        $('#ConsultFee').val(0)
    }
    else {
        $('#ConsultFee').val(DDCONFEE);
        $('#RegFee').val(DDREGFEE)
    }
    amountfillinpopup()

}


function amountfillinpopup() {
    var visiting = parseFloat($('#RegFee').val() || 0);
    var Consultation = parseFloat($('#ConsultFee').val() || 0);

    var tot = parseFloat(visiting + Consultation);
    $('#regtotal').val(tot.toFixed(2));

    var Id = $('#PayType').val();
    $('#regcash').val(0.00);
    $('#regupi').val(0.00);
    $('#regcard').val(0.00);

    if (Id == 1) { $('#regcash').val(tot); }
    else if (Id == 3) { $('#regupi').val(tot); }
    else if (Id == 4) { $('#regcard').val(tot); }
    else { $('#regupi').val(0); $('#regupi').val(0); $('#regcard').val(0); }
}


function closePop() {
    var Cash = parseFloat($("#regcash").val() || 0);
    var Upi = parseFloat($("#regupi").val() || 0);
    var Card = parseFloat($("#regcard").val() || 0);
    var Result = parseFloat((Cash + Upi + Card) || 0);
    if ($('#PayType').val() == 2) {
        $("#regcash").val(0)
        $("#regupi").val(0)
        $("#regcard").val(0)
        $('#registrationpayment').modal('hide');
    }
    else {
        if (Result != parseFloat($('#regtotal').val() || 0)) {
            warningshow('Please Check Payment Amount', 'revcash');
        }
        else {
            /*$('#btnsubmit').click();*/
            $('#registrationpayment').modal('hide');
        }
    }
}

function discountcalculation() {

    if (parseFloat($('#OtherFee').val() || 0) > 100) {
        warningshow('Discount must be less than or equal to 100', 'OtherFee');
        parseFloat($("#OtherFee").val(''));
        parseFloat($("#ConsultFee").val(fixedconfee));
    }
    else {
        var Percentage = parseFloat($("#OtherFee").val() || 0);
        var NewTotal = fixedconfee * Percentage / 100;

        $('#ConsultFee').val(fixedconfee - NewTotal);
        DDCONFEE = (fixedconfee - NewTotal)
        amountfillinpopup()
    }
}




function GetAppointment(AppointmentId, TknNo) {

    $('#AppointmentId').val(AppointmentId)
    var data = {};
    data.AppointmentId = AppointmentId;
    $.ajax({
        type: "POST",
        url: "../Master/AppointmentGetandGets",
        data: data,
        success: function (result) {

            if (AppointmentId == 0)
                ShowAppointmentlist(result.oList);

            else {
                ShowAppointmentGet(result.oList);
            }
        }
    });

    setTimeout(function () {
        $('#TokenNo').val(TknNo);
    }, 1000);
}


function ShowAppointmentlist(result) {
    debugger;
    $("#tblAppointments tbody").empty();
    var EmptyFlag = 0;
    LayouEOD = $('#LayouEOD').text();
    var responseText = "<table width=100%><thead><tr><th align=center>Sl#</th><th>Name</th><th>Doctor</th><th>Date</th><th>Time</th><th>Mob.No</th><th>Tok#</th><th>Edit</th></tr></thead><tbody>";
    var slno = 0;
    for (var i = 0; i < result.length; i++) {
        if (result[i].LastName == '' && result[i].Status1 == 0 && result[i].AppointmentDate == LayouEOD) {
            slno = parseInt(slno + 1);
            EmptyFlag = 1;
            responseText += '<tr><td align=center>' + slno
                + '</td><td>' + result[i].FirstName
                + '</td><td>' + result[i].Doctor
                + '</td><td>' + result[i].AppointmentDate
                + '</td><td>' + result[i].AppointmentTime
                + '</td><td>' + result[i].Contact
                + '</td><td>' + result[i].Branch
                + '</td><td><button type="button" style="width:100px" class="btn btn-primary btn-min-width mr-1 mb-1" onclick="GetAppointment(' + result[i].AppointmentId + ',' + result[i].Branch + ')">Apply</button>'
                + '</td></tr>';
        }
    }
    $('#tblAppointments').html(responseText + '</tbody></table>');
    if (EmptyFlag == 0) {
        $('#tblAppointments').html('<table><tbody><tr><td align=center>NO APPOINMENT DATA</td></tr></tbody></table>');
    }
}

function ShowAppointmentGet(result) {
    $('#Appointmentpp').modal('hide');
    $('#Entry').show();
    $('#listing').hide();

    // ✅ Reset - treat appointment as NEW patient entry
    IsEditMode = false;
    $('#RegId').val(0);
    $('#ImgName').val('');
    selectedFilesList = [];
    $('#filePreviewArea').html('').hide();
    $('#fileCountBadge').hide().text('');
    $('#myImg').show().attr('src', '../app-assets/img/NoImage.png');
    $('#PdfLink').hide();

    if (result[0].Status == 1)
        $('#select_status').prop('checked', true);
    else
        $('#select_status').prop('checked', false);

    $('#PName').val(result[0].FirstName);
    $('#PDOB').val(result[0].DOB);
    $('#Age').val(result[0].Age);
    $('#PGender').val(result[0].Gender);
    $('#EmailId').val(result[0].Email);
    $('#MobileNo').val(result[0].Contact);
    $('#Doctor').val(result[0].DoctorId);

    GetPatientAge();
}