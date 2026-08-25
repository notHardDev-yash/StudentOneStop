const API_KEY =
  import.meta.env.VITE_GOOGLE_DRIVE_API_KEY;

const ROOT_FOLDER_ID =
  import.meta.env.VITE_GOOGLE_DRIVE_FOLDER_ID;

/* =========================================================
   CONFIG CHECK
========================================================= */

function checkConfig() {
  if (!API_KEY) {
    throw new Error(
      "Google Drive API key missing. .env file check karo."
    );
  }

  if (!ROOT_FOLDER_ID) {
    throw new Error(
      "Google Drive folder ID missing. .env file check karo."
    );
  }
}

/* =========================================================
   DRIVE REQUEST
========================================================= */

async function driveRequest(url) {
  checkConfig();

  const separator =
    url.includes("?") ? "&" : "?";

  const response = await fetch(
    `${url}${separator}key=${API_KEY}`
  );

  if (!response.ok) {
    const errorText =
      await response.text();

    console.error(
      "Google Drive API Error:",
      errorText
    );

    throw new Error(
      `Google Drive API error (${response.status})`
    );
  }

  return response.json();
}

/* =========================================================
   LIST FOLDER
========================================================= */

async function listFolder(folderId) {
  let files = [];
  let pageToken = "";

  do {
    const params =
      new URLSearchParams();

    params.set(
      "q",
      `'${folderId}' in parents and trashed = false`
    );

    params.set(
      "pageSize",
      "1000"
    );

    params.set(
      "fields",
      "nextPageToken,files(id,name,mimeType,webViewLink)"
    );

    params.set(
      "supportsAllDrives",
      "true"
    );

    params.set(
      "includeItemsFromAllDrives",
      "true"
    );

    if (pageToken) {
      params.set(
        "pageToken",
        pageToken
      );
    }

    const url =
      `https://www.googleapis.com/drive/v3/files?${params.toString()}`;

    const data =
      await driveRequest(url);

    files =
      files.concat(
        data.files || []
      );

    pageToken =
      data.nextPageToken || "";

  } while (pageToken);

  return files;
}

/* =========================================================
   RECURSIVE FOLDER SCAN
========================================================= */

async function scanFolder(
  folderId,
  folderPath = "",
  depth = 0
) {
  if (depth > 8) {
    return [];
  }

  const children =
    await listFolder(folderId);

  let files = [];

  for (const item of children) {
    const isFolder =
      item.mimeType ===
      "application/vnd.google-apps.folder";

    if (isFolder) {
      const nextPath =
        folderPath
          ? `${folderPath}/${item.name}`
          : item.name;

      const nestedFiles =
        await scanFolder(
          item.id,
          nextPath,
          depth + 1
        );

      files.push(
        ...nestedFiles
      );

    } else {
      files.push({
        ...item,
        folderPath,
      });
    }
  }

  return files;
}

/* =========================================================
   STUDY MATERIAL CHECK
========================================================= */

function isStudyMaterial(file) {
  const name =
    (file.name || "")
      .toLowerCase();

  return (
    file.mimeType ===
      "application/pdf" ||

    file.mimeType ===
      "application/vnd.google-apps.document" ||

    name.endsWith(".pdf")
  );
}

/* =========================================================
   CATEGORY DETECTOR
========================================================= */

function detectCategory(
  value = ""
) {
  const text =
    value.toLowerCase();

  if (
    text.includes("dsa") ||
    text.includes("algorithm") ||
    text.includes("data structure") ||
    text.includes("java") ||
    text.includes("c++") ||
    text.includes("python")
  ) {
    return "Programming";
  }

  if (
    text.includes("dbms") ||
    text.includes("operating system") ||
    text.includes("computer network") ||
    text.includes("networking") ||
    text.includes("oops") ||
    text.includes("oop")
  ) {
    return "CS Fundamentals";
  }

  if (
    text.includes("react") ||
    text.includes("javascript") ||
    text.includes("html") ||
    text.includes("css") ||
    text.includes("node") ||
    text.includes("web development") ||
    text.includes("frontend") ||
    text.includes("backend")
  ) {
    return "Development";
  }

  if (
    text.includes("machine learning") ||
    text.includes("artificial intelligence") ||
    text.includes("data science") ||
    text.includes("deep learning") ||
    text.includes("sql")
  ) {
    return "AI & Data";
  }

  if (
    text.includes("aptitude") ||
    text.includes("reasoning") ||
    text.includes("placement") ||
    text.includes("interview") ||
    text.includes("hr")
  ) {
    return "Placement";
  }

  return "Other";
}

/* =========================================================
   ICON
========================================================= */

function getIcon(category) {
  const icons = {
    Programming: "💻",
    "CS Fundamentals": "⚙️",
    Development: "🌐",
    "AI & Data": "🤖",
    Placement: "🎯",
    Other: "📚",
  };

  return (
    icons[category] ||
    "📚"
  );
}

/* =========================================================
   OPEN URL
========================================================= */

function getOpenUrl(file) {
  if (file.webViewLink) {
    return file.webViewLink;
  }

  if (
    file.mimeType ===
    "application/vnd.google-apps.document"
  ) {
    return (
      `https://docs.google.com/document/d/${file.id}/edit`
    );
  }

  return (
    `https://drive.google.com/file/d/${file.id}/view`
  );
}

/* =========================================================
   MAIN EXPORT
========================================================= */

export async function getStudyMaterials() {
  checkConfig();

  const allFiles =
    await scanFolder(
      ROOT_FOLDER_ID
    );

  const materials =
    allFiles
      .filter(
        isStudyMaterial
      )

      .map((file) => {
        const category =
          detectCategory(
            `${file.folderPath || ""} ${file.name || ""}`
          );

        return {
          id:
            file.id,

          name:
            file.name,

          title:
            (
              file.name ||
              "Study Material"
            ).replace(
              /\.pdf$/i,
              ""
            ),

          subject:
            file.folderPath ||
            "Study Material",

          folderPath:
            file.folderPath ||
            "",

          category,

          icon:
            getIcon(
              category
            ),

          pdf:
            getOpenUrl(
              file
            ),

          webViewLink:
            file.webViewLink,
        };
      });

  materials.sort(
    (a, b) =>
      a.title.localeCompare(
        b.title
      )
  );

  return materials;
}