var fonts = {
  Roboto: {
    normal: "./fonts/Geogrotesque-Regular.ttf",
    bold: "./fonts/Geogrotesque-SemiBold.ttf",
    italics: "./fonts/Geogrotesque-Italic.ttf",
    bolditalics: "./fonts/Geogrotesque-BoldItalic.ttf",
  },
  DIN: {
    normal: "./fonts/DIN.ttf",
    medium: "./fonts/DIN-Medium.ttf",
    bold: "./fonts/DIN-Bold.ttf",
  },
};

var PdfPrinter = require("pdfmake");
var printer = new PdfPrinter(fonts);
var fs = require("fs");

var thermsOfDistribution = require("./layoutsPhysician/ThermsOfDistribution.js");
var distributorDiscounts = require("./layoutsPhysician/DistributorDiscounts.js");
var eent = require("./layoutsPhysician/Eent.js");
var visionCare = require("./layoutsPhysician/VisionCare.js");
var endoscopy = require("./layoutsPhysician/Endoscopy.js");
var lighting = require("./layoutsPhysician/Lighting.js");
var womensHealth = require("./layoutsPhysician/WomensHealth.js");
var coreBloodPressure = require("./layoutsPhysician/CoreBloodPressure.js");
var stethoscopes = require("./layoutsPhysician/Stethoscopes.js");
var thermometry = require("./layoutsPhysician/Thermometry.js");
var flexiport = require("./layoutsPhysician/Flexiport.js");
var connexProBP3400 = require("./layoutsPhysician/ConnexProBP3400.js");
var proBP2000 = require("./layoutsPhysician/ProBP2000.js");
var homeHealth = require("./layoutsPhysician/HomeHealth.js");
var connexSpotMonitor = require("./layoutsPhysician/ConnexSpotMonitor.js");
var cvsm = require("./layoutsPhysician/CVSM.js");
var ciws = require("./layoutsPhysician/CIWS.js");
var cp50ECG = require("./layoutsPhysician/CP50ECG.js");
var cp150ECG = require("./layoutsPhysician/CP150ECG.js");
var pcBasedECG = require("./layoutsPhysician/PC-BasedECG.js");
var spirometry = require("./layoutsPhysician/Spirometry.js");
var abpmSystems = require("./layoutsPhysician/ABPMSystems.js");
var holterECGSystems = require("./layoutsPhysician/HolterECGSystems.js");
var cardiology = require("./layoutsPhysician/Cardiology.js");
var respiratory = require("./layoutsPhysician/Respiratory.js");
var veterinary = require("./layoutsPhysician/Veterinary.js");
var spot4400 = require("./layoutsPhysician/SPOT4400.js");
var cardiologyWelchAllyn = require("./layoutsPhysician/CardiologyWelchAllyn.js");
var connex360 = require("./layoutsPhysician/Connex360.js");

async function createDocument(
  discounts,
  data,
  rutaPdf,
  rutaPdfIp,
  nombreArchivo,
  region,
  para,
  effectiveDate,
  anio,
  printTerms,
  pdfLanguage,
  modality
) {
  try {
    const fecha = new Date();
    fecha.toLocaleDateString();

    var from = "";
    if (para !== "") {
      from = "To: " + para;
    }

    const coverPage = [
      {
        stack: [
          {
            image: "v2/images/portada-physician.png",
            width: 630,
            height: 850,
            alignment: "center",
            absolutePosition: { x: 0, y: 0 },
          },
          {
            text: "Physician / Hospital",
            style: "coverSubHeader",
            alignment: "left",
            absolutePosition: { x: 30, y: 150 }
          },
          {
            text: anio + " Price List",
            style: "coverSubHeader2",
            alignment: "left",
            absolutePosition: { x: 30, y: 180 }
          },
          {
            canvas: [
              {
                type: "line",
                x1: 0,
                y1: 0,
                x2: 200,
                y2: 0,
                lineWidth: 1,
                lineColor: "#1f9bc3"
              }
            ],
            absolutePosition: { x: 30, y: 230 }
          },
          {
            text: region,
            style: "coverSubHeader3",
            alignment: "left",
            absolutePosition: { x: 30, y: 250 }
          },
          {
            text: from,
            style: "coverSubHeader3",
            alignment: "left",
            absolutePosition: { x: 30, y: 270 }
          },
          {
            text: "Effective " + effectiveDate,
            style: "coverSubTitle",
            alignment: "left",
            absolutePosition: { x: 30, y: 750 }
          },
          {
            text: "Baxter is not bound by errors (including omissions) \n The prices set forth herein are suggested only \nPrices subject to change without notice \n" ,
            style: "coverSubTitle2",
            alignment: "left",
            absolutePosition: { x: 30, y: 760 }
          },
          {
            text: "All Prices in US Dollars",
            style: "coverSubTitle3",
            alignment: "left",
            absolutePosition: { x: 30, y: 800 }
          },
        ],
      },
      { text: "", pageBreak: "after" }
    ];

    function createRoundedHeader(text) {
      const width = 535;
      const fontSize = 17;
      const paddingX = 10;
      const paddingY = 3;
      const lineHeight = 20;
      const radius = 8;

      // Ajustar las líneas según el ancho disponible
      const maxChars = 75;
      const words = String(text).split(" ");
      const lines = [];
      let currentLine = "";

      words.forEach(word => {
        const test = currentLine ? currentLine + " " + word : word;

        if (test.length > maxChars) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = test;
        }
      });

      if (currentLine) lines.push(currentLine);

      const height = lines.length * lineHeight + paddingY * 2;

      const textSvg = lines.map((line, index) => `
        <text
          x="${paddingX}"
          y="${paddingY + fontSize + index * lineHeight}"
          font-family="Roboto"
          font-size="${fontSize}"
          font-weight="bold"
          fill="#FFFFFF"
        >${escapeXml(line)}</text>
      `).join("");

      return {
        svg: `
          <svg xmlns="http://www.w3.org/2000/svg"
              width="${width}" height="${height}"
              viewBox="0 0 ${width} ${height}">
            <path
              d="M 8 0 H ${width} V ${height - 8}
                Q ${width} ${height} ${width - 8} ${height}
                H 0 V 8 Q 0 0 8 0 Z"
              fill="#001A72"
            />
            ${textSvg}
          </svg>
        `,
        width,
        height
      };
    }

    function escapeXml(text) {
      return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
    }

    var index2 = [];
    index2.push({
        stack: [
          {
            image: "v2/images/indice-physician.png",
            width: 625,
            height: 95,
            alignment: "center",
            absolutePosition: { x: 0, y: 0 },
          }
        ],
      })
    index2.push("\n");
    index2.push("\n");
    index2.push("\n");
    index2.push("\n");
    index2.push("\n");
    index2.push("\n");
    index2.push("\n");
    index2.push({
      columns: [
        [{ text: "" }],
        [{ text: "Page", style: "indexPage", alignment: "right" }],
      ],
    });

    for (var i = 0; i < discounts.length; i++) {
      if (discounts[i].Product_Category === "EENT") {
        const header = createRoundedHeader("EENT");
        index2.push(header);

        const dataLayout = data.filter((objeto) => objeto.Category === "EENT");
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }
      if (discounts[i].Product_Category === "Vision Care") {
        index2.push("\n");
        index2.push("\n");
        const header = createRoundedHeader("Vision Care");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "Vision Care"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "Endoscopy") {
        index2.push("\n");
        const header = createRoundedHeader("Endoscopy");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "Endoscopy"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "Lighting") {
        index2.push("\n");
        const header = createRoundedHeader("Lighting");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "Lighting"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "Cardiology") {
        index2.push("\n");
        const header = createRoundedHeader("Cardiology");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "Cardiology"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "Respiratory") {
        index2.push("\n");
        const header = createRoundedHeader("Respiratory");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "Respiratory"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "Womens Health") {
        index2.push("\n");
        const header = createRoundedHeader("Women's Health");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "Womens Health"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "Core Blood Pressure") {
        index2.push("\n");
        const header = createRoundedHeader("Core Blood Pressure");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "Core Blood Pressure"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "Stethoscopes") {
        index2.push("\n");
        const header = createRoundedHeader("Stethoscopes");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "Stethoscopes"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "Thermometry") {
        index2.push("\n");
        const header = createRoundedHeader("Thermometry");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "Thermometry"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "Flexiport") {
        index2.push("\n");
        const header = createRoundedHeader("Flexiport");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "Flexiport"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "ProBP 3400") {
        index2.push("\n");
        const header = createRoundedHeader("ProBP 3400");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "Connex ProBP 3400"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g],
            },
          });
        }
      }

      if (discounts[i].Product_Category === "ProBP 2000") {
        index2.push("\n");
        const header = createRoundedHeader("ProBP 2000");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "ProBP 2000"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "Home Health") {
        index2.push("\n");
        const header = createRoundedHeader("Home Health");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "Home Health"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      console.log(discounts[i].Product_Category)

      if (discounts[i].Product_Category === "CSM") {
        index2.push("\n");
        const header = createRoundedHeader("CSM");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "Connex Spot Monitor"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "Connex 360 Vital Signs Monitor") {
        index2.push("\n");
        const header = createRoundedHeader("Connex 360 Vital Signs Monitor");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "Connex 360 Vital Signs Monitor"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "CVSM") {
        index2.push("\n");
        const header = createRoundedHeader("CVSM");
        index2.push(header);
        
        const dataLayout = data.filter((objeto) => objeto.Category === "CVSM");
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "CIWS") {
        index2.push("\n");
        const header = createRoundedHeader("CIWS");
        index2.push(header);

        const dataLayout = data.filter((objeto) => objeto.Category === "CIWS");
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g],
            },
          });
        }
      }

      if (discounts[i].Product_Category === "CP50 ECG") {
        index2.push("\n");
        const header = createRoundedHeader("CP50 ECG");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "CP50 ECG"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "CP150 ECG") {
        index2.push("\n");
        const header = createRoundedHeader("CP150 ECG");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "CP150 ECG"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "PC-Based ECG") {
        index2.push("\n");
        const header = createRoundedHeader("PC-Based ECG");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "PC-Based ECG"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "Spirometry") {
        index2.push("\n");
        const header = createRoundedHeader("Spirometry");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "Spirometry"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g],
            },
          });
        }
      }

      if (discounts[i].Product_Category === "Veterinary") {
        index2.push("\n");
        const header = createRoundedHeader("Veterinary");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "Veterinary"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "ABPM Systems") {
        index2.push("\n");
        const header = createRoundedHeader("ABPM Systems");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "ABPM Systems"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g],
            },
          });
        }
      }

      if (discounts[i].Product_Category === "Holter ECG Systems") {
        index2.push("\n");
        const header = createRoundedHeader("Holter ECG Systems");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "Holter ECG Systems"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "SPOT 4400") {
        index2.push("\n");
        const header = createRoundedHeader("SPOT 4400");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "SPOT 4400"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }

      if (discounts[i].Product_Category === "Cardiology Welch Allyn") {
        index2.push("\n");
        const header = createRoundedHeader("Cardiology Welch Allyn");
        index2.push(header);

        const dataLayout = data.filter(
          (objeto) => objeto.Category === "Cardiology Welch Allyn"
        );
        const gruposUnicosOrdenados = [
          ...new Set(dataLayout.map((item) => item.Group)),
        ]
          .filter(Boolean) // Eliminar valores nulos o undefined
          .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA =
              dataLayout.find((item) => item.Group === a)?.Order_Group || 0;
            const orderB =
              dataLayout.find((item) => item.Group === b)?.Order_Group || 0;
            return orderA - orderB;
          });

        for (var g = 0; g < gruposUnicosOrdenados.length; g++) {
          index2.push({
            toc: {
              id: gruposUnicosOrdenados[g].replace(/\s/g, ""),
            },
          });
        }
      }
    }

    index2.push({ text: "", pageBreak: "after" });

    //Para armar el contenido de forma dinámica
    var contenido = [];

    contenido.push(coverPage);

    var distributorDiscountsLayout =
      await distributorDiscounts.getDistributorDiscounts(discounts, printTerms); // Add Print Terms for Discounts Title -- AEGH -- 01/10/2025
    contenido.push(distributorDiscountsLayout);

    contenido.push(index2);

    /**
     * FLC Dynamic Printing of Terms and Conditions
     * AEGH -- 01/06/2025
     */
    if (printTerms) {
      var thermsOfDistributionLayout =
        await thermsOfDistribution.getThermsOfDistribution();
      contenido.push(thermsOfDistributionLayout);
    }

    for (var i = 0; i < discounts.length; i++) {
      if (discounts[i].Product_Category === "EENT") {
        var eentLayout = await eent.getEent(data, pdfLanguage, modality);
        contenido.push(eentLayout);
      }

      if (discounts[i].Product_Category === "Vision Care") {
        var visionCareLayout = await visionCare.getVisionCare(data, modality);
        contenido.push(visionCareLayout);
      }

      if (discounts[i].Product_Category === "Endoscopy") {
        var endoscopyLayout = await endoscopy.getEndoscopy(data, modality);
        contenido.push(endoscopyLayout);
      }

      if (discounts[i].Product_Category === "Lighting") {
        var lightingLayout = await lighting.getLighting(data, pdfLanguage, modality);
        contenido.push(lightingLayout);
      }

      if (discounts[i].Product_Category === "Womens Health") {
        var womensHealthLayout = await womensHealth.getWomensHealth(data, pdfLanguage, modality);
        contenido.push(womensHealthLayout);
      }

      if (discounts[i].Product_Category === "Core Blood Pressure") {
        var coreBloodPressureLayout =
          await coreBloodPressure.getCoreBloodPressure(data, modality);
        contenido.push(coreBloodPressureLayout);
      }

      if (discounts[i].Product_Category === "Stethoscopes") {
        var stethoscopesLayout = await stethoscopes.getStethoscopes(data, modality);
        contenido.push(stethoscopesLayout);
      }

      if (discounts[i].Product_Category === "Thermometry") {
        var thermometryLayout = await thermometry.getThermometry(data, pdfLanguage, modality);
        contenido.push(thermometryLayout);
      }

      if (discounts[i].Product_Category === "Flexiport") {
        var flexiportLayout = await flexiport.getFlexiport(data, modality);
        contenido.push(flexiportLayout);
      }

      if (discounts[i].Product_Category === "ProBP 2000") {
        var proBP2000Layout = await proBP2000.getProBP2000(data, pdfLanguage, modality);
        contenido.push(proBP2000Layout);
      }

      if (discounts[i].Product_Category === "ProBP 3400") {
        var connexProBP3400Layout = await connexProBP3400.getConnexProBd3400(
          data, modality
        );
        contenido.push(connexProBP3400Layout);
      }

      if (discounts[i].Product_Category === "Cardiology") {
        var cardiologyLayout = await cardiology.getCardiology(data, pdfLanguage, modality);
        contenido.push(cardiologyLayout);
      }

      if (discounts[i].Product_Category === "Respiratory") {
        var respiratoryLayout = await respiratory.getRespiratory(data, modality);
        contenido.push(respiratoryLayout);
      }

      if (discounts[i].Product_Category === "Veterinary") {
        var veterinaryLayout = await veterinary.getVeterinary(data, modality);
        contenido.push(veterinaryLayout);
      }

      if (discounts[i].Product_Category === "Home Health") {
        var homeHealthLayout = await homeHealth.getHomeHealth(data, modality);
        contenido.push(homeHealthLayout);
      }

      if (discounts[i].Product_Category === "CSM") {
        var connexSpotMonitorLayout =
          await connexSpotMonitor.getConnexSpotMonitor(data, pdfLanguage, modality);
        contenido.push(connexSpotMonitorLayout);
      }

      if (discounts[i].Product_Category === "Connex 360 Vital Signs Monitor") {
        var connex360Layout =
          await connex360.getConnex360(data, modality);
        contenido.push(connex360Layout);
      }

      if (discounts[i].Product_Category === "CVSM") {
        var cvsmLayout = await cvsm.getCvsm(data, pdfLanguage, modality);
        contenido.push(cvsmLayout);
      }

      if (discounts[i].Product_Category === "CIWS") {
        var ciwsLayout = await ciws.getCiws(data, pdfLanguage, modality);
        contenido.push(ciwsLayout);
      }

      if (discounts[i].Product_Category === "CP50 ECG") {
        var cp50ECGLayout = await cp50ECG.getCP50ECG(data, modality);
        contenido.push(cp50ECGLayout);
      }

      if (discounts[i].Product_Category === "CP150 ECG") {
        var cp150ECGLayout = await cp150ECG.getCP150ECG(data, modality);
        contenido.push(cp150ECGLayout);
      }

      if (discounts[i].Product_Category === "PC-Based ECG") {
        var pcBasedECGLayout = await pcBasedECG.getPCBasedECG(data, modality);
        contenido.push(pcBasedECGLayout);
      }

      if (discounts[i].Product_Category === "Spirometry") {
        var spirometryLayout = await spirometry.getSpirometry(data, modality);
        contenido.push(spirometryLayout);
      }

      if (discounts[i].Product_Category === "ABPM Systems") {
        var abpmSystemsLayout = await abpmSystems.getABPMSystems(data, modality);
        contenido.push(abpmSystemsLayout);
      }

      if (discounts[i].Product_Category === "Holter ECG Systems") {
        var holterECGSystemsLayout = await holterECGSystems.getHolterECGSystems(
          data, modality
        );
        contenido.push(holterECGSystemsLayout);
      }

      if (discounts[i].Product_Category === "SPOT 4400") {
        var spot4400Layout = await spot4400.getSPOT4400(data, pdfLanguage, modality);
        contenido.push(spot4400Layout);
      }

      if (discounts[i].Product_Category === "Cardiology Welch Allyn") {
        var cardiologyWelchAllynLayout =
          await cardiologyWelchAllyn.getCardiologyWelch(data, pdfLanguage, modality);
        contenido.push(cardiologyWelchAllynLayout);
      }
    }

    var docDefinition = {
      pageMargins: [30, 12, 30, 30],
      footer: function (currentPage, pageCount) {
        if (currentPage > 2) {
          return {
            margin: [30, 0, 30, 30],
            table: {
              widths: [450, 80],
              body: [
                [
                  {
                    border: [false, false, false, false],
                    text:
                      "Latin America and Caribbean Price List - Effective " +
                      effectiveDate +
                      " (Rev.I)",
                    fillColor: "#001A72",
                    style: "footer",
                  },
                  {
                    border: [false, false, false, false],
                    text: "Page " + currentPage.toString() + " of " + pageCount,
                    fillColor: "#001A72",
                    style: "footer",
                    alignment: "right",
                  },
                ],
              ],
            },
          };
        }
      },
      content: contenido,
      pageBreakBefore: function (
        currentNode,
        followingNodesOnPage,
        nodesOnNextPage,
        previousNodesOnPage
      ) {
        return (
          currentNode.headlineLevel === 1 && followingNodesOnPage.length === 0
        );
      },
      styles: {
        coverHeader: {
          fontSize: 50,
          bold: true,
          color: "#fffffff",
          background: "#001A72",
        },
        coverSubHeader: {
          fontSize: 20,
          bold: false,
          color: "#ffffff",
        },
        coverSubHeader2: {
          fontSize: 40,
          bold: true,
          color: "#ffffff",
        },
        coverSubHeader3: {
          fontSize: 15,
          bold: false,
          color: "#1f9bc3",
        },
        coverTitle: {
          fontSize: 35,
          bold: true,
          color: "#43B02A",
        },
        coverSubTitle: {
          fontSize: 15,
          bold: true,
          color: "#001A72",
        },
        coverSubTitle2: {
          fontSize: 10,
          bold: false,
          color: "#001A72",
        },
        coverSubTitle3: {
          fontSize: 10,
          bold: true,
          color: "#001A72",
        },
        headerIndex: {
          fontSize: 20,
          bold: true,
          color: "#ffffff",
        },
        headerTitles: {
          fontSize: 17,
          bold: true,
          color: "#ffffff",
        },
        headerColor: {
          fontSize: 15,
          bold: true,
          color: "#ffffff",
        },
        indexPage: {
          fontSize: 17,
          bold: true,
          color: "#154898",
        },
        indexOptions: {
          fontSize: 12,
          color: "#001A72",
          font: "DIN",
        },
        header: {
          fontSize: 15,
          bold: true,
          color: "#001A72",
        },
        header2: {
          fontSize: 12,
          bold: true,
          color: "#001A72",
        },
        header3: {
          fontSize: 16,
          bold: true,
          color: "#ffffff",
        },
        headerRed: {
          fontSize: 15,
          bold: true,
          color: "#001A72",
        },
        header4: {
          fontSize: 15,
          bold: true,
          color: "#154898",
        },
        index: {
          font: "DIN",
          fontSize: 10,
          color: "#001A72",
        },
        indexbackground: {
          fontSize: 8,
          color: "#ffffff",
          bold: true,
          background: "#546ce4",
        },
        textoTherms: {
          font: "DIN",
          fontSize: 7.7,
          color: "#001A72",
        },
        subheader: {
          fontSize: 13,
          bold: true,
          color: "#001A72",
        },
        subheader2: {
          fontSize: 13,
          bold: true,
          color: "#FF0000",
          italics: true,
        },
        textotabla: {
          font: "DIN",
          fontSize: 8,
          color: "#001A72",
        },
        textotablaD: {
          font: "DIN",
          fontSize: 8,
          color: "#737373",
        },
        textotablaR: {
          font: "DIN",
          fontSize: 8,
          color: "#FF0000",
          bold: true,
        },
        textotablabold: {
          fontSize: 7,
          bold: true,
          color: "#154898",
        },
        textotablatitle: {
          fontSize: 9,
          bold: true,
          color: "#154898",
        },
        textotablacolor: {
          fontSize: 10,
          color: "#ffffff",
          bold: true,
        },
        textotablacolorlarge: {
          fontSize: 12,
          color: "#ffffff",
          bold: true,
        },
        textotablalarge: {
          fontSize: 12,
          color: "#001A72",
          font: "DIN",
        },
        footer: {
          fontSize: 10,
          color: "#ffffff",
          bold: true,
        },
      },
    };

    var pdfDoc = printer.createPdfKitDocument(docDefinition);
    pdfDoc.pipe(fs.createWriteStream(rutaPdf + nombreArchivo + ".pdf"));
    pdfDoc.end();
    return (response = {
      data: {
        status: 1,
        message: "PDF generado de manera exitosa",
        pdfPath: rutaPdfIp + nombreArchivo + ".pdf",
      },
    });
  } catch (error) {
    console.log(error);
    return (response = {
      data: {
        status: 0,
        message:
          "Se generó un error al intentar generar el PDF, intente de nuevo",
        pdfPath: "",
      },
    });
  }
}

//createDocument("", "", "nombreArchivo", "zona", 2, "layouts")

module.exports = {
  createDocument: createDocument,
};
