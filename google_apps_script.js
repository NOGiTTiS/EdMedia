/**
 * ระบบสารสนเทศคลังสื่อ เทคโนโลยี และแหล่งเรียนรู้ (มาตรฐาน 3.2.4)
 * Google Apps Script Web App สำหรับเชื่อมโยงระบบฐานข้อมูล Google Sheets และไฟล์บน Google Drive
 * 
 * วิธีการติดตั้ง:
 * 1. สร้าง Google Sheets ใหม่ใน Google Drive ของโรงเรียน
 * 2. ไปที่ ส่วนขยาย (Extensions) > Apps Script
 * 3. ลบโค้ดเดิมออกทั้งหมด แล้วคัดลอกโค้ดนี้ไปวาง จากนั้นกดบันทึก
 * 4. กดปุ่ม "การทำให้ใช้งานได้ (Deploy)" > "การทำให้ใช้งานได้ใหม่ (New Deployment)"
 * 5. เลือกประเภทเป็น "เว็บแอป (Web App)"
 *    - คำอธิบาย: บริการหลังบ้านระบบคลังสื่อ EdMedia
 *    - ทำงานในฐานะ: "ฉัน" (บัญชี Google Workspace ของโรงเรียน)
 *    - ผู้มีสิทธิ์เข้าถึง: "ทุกคน" (Anyone)
 * 6. คัดลอก "URL ของเว็บแอป" ที่ได้ไปใส่ในไฟล์ .env.local ในตัวแปร GOOGLE_APPS_SCRIPT_URL
 */

// โฟลเดอร์สำหรับเก็บไฟล์ที่อัปโหลด
const UPLOADS_FOLDER_NAME = "TUNorth_EdMedia_Uploads";

// ตรวจสอบและสร้างชีตเริ่มต้น
function ensureSheetsExist() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // 1. ชีตเก็บข้อมูลทะเบียนสื่อ
  let mediaSheet = ss.getSheetByName("MediaDatabase");
  if (!mediaSheet) {
    mediaSheet = ss.insertSheet("MediaDatabase");
    mediaSheet.appendRow(['id', 'timestamp', 'academicYear', 'semester', 'teacherName', 'learningGroup', 'mediaTitle', 'category', 'description', 'fileUrl', 'tags']);
    // ปรับให้สวยงาม ล็อกแถวแรก
    mediaSheet.setFrozenRows(1);
    mediaSheet.getRange("A1:K1").setFontWeight("bold").setBackground("#e0e7ff");
  }

  // 2. ชีตเก็บรายงานการใช้สื่อ
  let reportSheet = ss.getSheetByName("UsageReports");
  if (!reportSheet) {
    reportSheet = ss.insertSheet("UsageReports");
    reportSheet.appendRow(['id', 'timestamp', 'mediaId', 'academicYear', 'semester', 'teacherName', 'usageDate', 'studentCount', 'usageDetails', 'feedback', 'reportFileUrl']);
    // ล็อกแถวแรก
    reportSheet.setFrozenRows(1);
    reportSheet.getRange("A1:K1").setFontWeight("bold").setBackground("#ccfbf1");
  }
}

// ตรวจสอบหรือสร้างโฟลเดอร์สำหรับอัปโหลดใน Google Drive
function getOrCreateUploadsFolder() {
  const folders = DriveApp.getFoldersByName(UPLOADS_FOLDER_NAME);
  if (folders.hasNext()) {
    return folders.next();
  } else {
    const folder = DriveApp.createFolder(UPLOADS_FOLDER_NAME);
    // ตั้งค่าสิทธิ์ให้อ่านได้จากลิงก์สำหรับแสดงไฟล์รายงาน/สื่อ
    folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return folder;
  }
}

// บันทึกไฟล์ที่ได้รับเข้า Google Drive และส่งกลับลิงก์ดาวน์โหลด
function saveFileToDrive(base64Data, fileName, mimeType) {
  if (!base64Data) return "";
  
  try {
    const folder = getOrCreateUploadsFolder();
    const decodedData = Utilities.base64Decode(base64Data);
    const blob = Utilities.newBlob(decodedData, mimeType, fileName);
    const file = folder.createFile(blob);
    
    // ตั้งค่าให้อ่านได้แบบสาธารณะผ่านลิงก์
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return file.getUrl();
  } catch (e) {
    Logger.log("Error saving file to Drive: " + e.toString());
    return "";
  }
}

// การร้องขอผ่าน HTTP GET (ดึงข้อมูล)
function doGet(e) {
  ensureSheetsExist();
  
  const action = e.parameter.action;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  if (action === "getMedia") {
    const sheet = ss.getSheetByName("MediaDatabase");
    const rows = sheet.getDataRange().getValues();
    const headers = rows[0];
    const data = [];
    
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      const item = {};
      for (let j = 0; j < headers.length; j++) {
        item[headers[j]] = row[j];
      }
      data.push(item);
    }
    
    return ContentService.createTextOutput(JSON.stringify(data))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  if (action === "getReports") {
    const sheet = ss.getSheetByName("UsageReports");
    const rows = sheet.getDataRange().getValues();
    const headers = rows[0];
    const data = [];
    
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      const item = {};
      for (let j = 0; j < headers.length; j++) {
        // จัดการเรื่องประเภทตัวเลขจำนวนผู้เรียน
        if (headers[j] === "studentCount") {
          item[headers[j]] = Number(row[j]) || 0;
        } else {
          item[headers[j]] = row[j];
        }
      }
      data.push(item);
    }
    
    return ContentService.createTextOutput(JSON.stringify(data))
      .setMimeType(ContentService.MimeType.JSON);
  }
  
  return ContentService.createTextOutput(JSON.stringify({ error: "Invalid action" }))
    .setMimeType(ContentService.MimeType.JSON);
}

// การร้องขอผ่าน HTTP POST (บันทึกข้อมูลและไฟล์)
function doPost(e) {
  ensureSheetsExist();
  
  try {
    const payload = JSON.parse(e.postData.contents);
    const action = payload.action;
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    
    if (action === "uploadFile") {
      const fileUrl = saveFileToDrive(payload.fileData, payload.fileName, payload.fileMimeType);
      return ContentService.createTextOutput(JSON.stringify({ fileUrl: fileUrl }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    if (action === "addMedia") {
      let fileUrl = payload.fileUrl || "";
      
      // จัดการการอัปโหลดไฟล์ (ถ้ามีข้อมูล base64 เข้ามา)
      if (payload.fileData && payload.fileName && payload.fileMimeType) {
        fileUrl = saveFileToDrive(payload.fileData, payload.fileName, payload.fileMimeType);
      }
      
      const sheet = ss.getSheetByName("MediaDatabase");
      const id = payload.id || Utilities.getUuid();
      const timestamp = payload.timestamp || new Date().toISOString();
      
      const newRow = [
        id,
        timestamp,
        payload.academicYear,
        payload.semester,
        payload.teacherName,
        payload.learningGroup,
        payload.mediaTitle,
        payload.category,
        payload.description,
        fileUrl,
        payload.tags || ""
      ];
      
      // แทรกขึ้นข้างบนสุด (แถวที่ 2) ต่อจากหัวตาราง
      sheet.insertRowBefore(2);
      sheet.getRange(2, 1, 1, newRow.length).setValues([newRow]);
      
      const responseObj = {
        id: id,
        timestamp: timestamp,
        academicYear: payload.academicYear,
        semester: payload.semester,
        teacherName: payload.teacherName,
        learningGroup: payload.learningGroup,
        mediaTitle: payload.mediaTitle,
        category: payload.category,
        description: payload.description,
        fileUrl: fileUrl,
        tags: payload.tags || ""
      };
      
      return ContentService.createTextOutput(JSON.stringify(responseObj))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    if (action === "addReport") {
      let reportFileUrl = payload.reportFileUrl || "";
      
      // จัดการการอัปโหลดหลักฐานรายงาน (ถ้าส่ง base64 มา)
      if (payload.fileData && payload.fileName && payload.fileMimeType) {
        reportFileUrl = saveFileToDrive(payload.fileData, payload.fileName, payload.fileMimeType);
      }
      
      const sheet = ss.getSheetByName("UsageReports");
      const id = payload.id || Utilities.getUuid();
      const timestamp = payload.timestamp || new Date().toISOString();
      
      const newRow = [
        id,
        timestamp,
        payload.mediaId,
        payload.academicYear,
        payload.semester,
        payload.teacherName,
        payload.usageDate,
        Number(payload.studentCount) || 0,
        payload.usageDetails,
        payload.feedback || "",
        reportFileUrl
      ];
      
      sheet.insertRowBefore(2);
      sheet.getRange(2, 1, 1, newRow.length).setValues([newRow]);
      
      const responseObj = {
        id: id,
        timestamp: timestamp,
        mediaId: payload.mediaId,
        academicYear: payload.academicYear,
        semester: payload.semester,
        teacherName: payload.teacherName,
        usageDate: payload.usageDate,
        studentCount: Number(payload.studentCount) || 0,
        usageDetails: payload.usageDetails,
        feedback: payload.feedback || "",
        reportFileUrl: reportFileUrl
      };
      
      return ContentService.createTextOutput(JSON.stringify(responseObj))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    return ContentService.createTextOutput(JSON.stringify({ error: "Invalid post action" }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
