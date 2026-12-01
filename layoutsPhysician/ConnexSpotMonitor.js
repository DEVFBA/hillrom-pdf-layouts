function multilineTextRenderer(text, x, y) {
    console.log("Texto a renderizar:", text);
    const lines = text.split('\n');
    lines.forEach((line, index) => {
        pdfMake.doc.text(line, x, y + index * pdfMake.doc._lineHeight);
    });
}

async function getConnexSpotMonitor(data, pdfLanguage, modality)
{
    const layout = []

    const connexData = data.filter(objeto => objeto.Category === "Connex Spot Monitor");

    const gruposUnicosOrdenados = [...new Set(connexData.map(item => item.Group))]
    .filter(Boolean) // Eliminar valores nulos o undefined
    .sort((a, b) => {
        // Ordenar por el atributo Order_Group
        const orderA = connexData.find(item => item.Group === a)?.Order_Group || 0;
        const orderB = connexData.find(item => item.Group === b)?.Order_Group || 0;
        return orderA - orderB;
    });

    const familiasUnicasOrdenadas = [...new Set(connexData.map(item => item.Family))]
    .filter(Boolean) // Eliminar valores nulos o undefined
    .sort((a, b) => {
        // Ordenar por el atributo Order_Group
        const orderA = connexData.find(item => item.Family === a)?.Order_Family || 0;
        const orderB = connexData.find(item => item.Family === b)?.Order_Family || 0;
        return orderA - orderB;
    });

    for(var g=0; g<gruposUnicosOrdenados.length; g++)
    {
        layout.push({text: '', pageBreak: 'after'  }); 
        
        const dataGroup = connexData.filter(objeto => objeto.Group === gruposUnicosOrdenados[g]);

        //Se sacan solo las familias de ese grupo
        const familiasUnicasOrdenadasGroup = [...new Set(dataGroup.map(item => item.Family))]
        .filter(Boolean) // Eliminar valores nulos o undefined
        .sort((a, b) => {
            // Ordenar por el atributo Order_Group
            const orderA = dataGroup.find(item => item.Family === a)?.Order_Family || 0;
            const orderB = dataGroup.find(item => item.Family === b)?.Order_Family || 0;
            return orderA - orderB;
        });

        layout.push("\n");
        layout.push({
            columns: [
                {
                    width: 190,
                    text: "Connex Spot Monitor",
                    style: "header3",
                    alignment: "center",
                    headerSegment: "left",
                    headerHeight: 23
                },
                {
                    width: 200,
                    text: gruposUnicosOrdenados[g],
                    style: "headerRed",
                    alignment: "center",
                    tocItem: gruposUnicosOrdenados[g].replace(/\s/g, ''),
                    headerSegment: "right",
                    headerHeight: 23
                }
            ],
            columnGap: 0,
            margin: [0, 0, 0, 6]
        });
        layout.push("\n");

        for(var f=0; f<familiasUnicasOrdenadas.length; f++)
        {
            if (familiasUnicasOrdenadasGroup.includes(familiasUnicasOrdenadas[f])) 
            {
                const dataFamily = connexData.filter(objeto => objeto.Family === familiasUnicasOrdenadas[f]);

                var data1 = [];

                f !== 0 && data1.push("\n");

                data1.push({text: "  " + familiasUnicasOrdenadas[f], style: 'header4', alignment: "left", color: "#154898", headerSegment: "gray"});
                data1.push("\n");

                var options =[]
                var pSItems = 0;
                options[pSItems] = [
                    ...(modality !== 'Master' ? [{text: 'Discount', style: 'textotablacolor', fillColor: '#154898',  alignment: 'center', linearGradient: ["#154999", "#054598"],}] : []),
                    {text: 'Material', style: 'textotablacolor', fillColor: '#154898',  alignment: 'center', linearGradient: ["#054598", "#0a54a2"],},
                    {text: 'Description', style: 'textotablacolor', fillColor: '#154898',  alignment: 'center', linearGradient: ["#0a54a2", "#0a77bb"],},
                    {text: 'Suggested Retail Price', style: 'textotablacolor', fillColor: '#154898', alignment: 'center', linearGradient: ["#0a77bb", "#0083c8"],},
                    {text: 'Comment', style: 'textotablacolor', fillColor: '#154898', alignment: 'center', linearGradient: ["#0083c8", "#0296d4"],}, 
                ]
                pSItems++

                for(var i=0; i<dataFamily.length; i++)
                {
                    
                    let commentFormatted = "";
                    if(dataFamily[i].Comment !== null) {
                        commentFormatted = dataFamily[i].Comment.replace(/\|\|/g, '\n');
                    }
                    if(dataFamily[i].Obsolescence === true)
                    {
                        options[pSItems] = [
                            ...(modality !== 'Master' ? [{ text: dataFamily[i].Discount, style: 'textotablaD', alignment: 'left'}] : []),
                            {text: dataFamily[i].Material, style: 'textotablaD', alignment: 'left'},
                            {text: dataFamily[i].Description, style: 'textotablaD'},
                            {text: "$" + (parseFloat(dataFamily[i].Suggested_Retail_Price) + 0.0001).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ","), style: 'textotablaD'},
                            {
                                text: [
                                    { text: "DISCONTINUED\n", style: 'textotablaR' }, // Primer fragmento con estilo
                                    { text: commentFormatted, style: 'textotablaD', canvasContext: multilineTextRenderer }  // Segundo fragmento con estilo
                                ]
                            }
                        ]
                    }
                    else {
                        options[pSItems] = [
                            ...(modality !== 'Master' ? [{ text: dataFamily[i].Discount, style: 'textotablaD', alignment: 'left'}] : []),
                            {text: dataFamily[i].Material, style: 'textotabla', alignment: 'left'},
                            {text: dataFamily[i].Description, style: 'textotabla'},
                            {text: "$" + (parseFloat(dataFamily[i].Suggested_Retail_Price) + 0.0001).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ","), style: 'textotabla'},
                            {text: commentFormatted, style: 'textotabla', pre: true}
                        ]
                    }
                    
                    pSItems++
                }

                const widthsTable = modality === 'Master' ? [80, "*", 80, 80] : [50, 65, "*", 77, 80]

                data1.push({
                    table: {
                        widths: widthsTable,
                        headerRows: 1,
                        body: options
                    },
                    layout: {
                        hLineWidth: function () {
                            return  0.7;
                        },
                        vLineWidth: function () {
                            return 0.7;
                        },
                        hLineColor: function () {
                            return 'gray';
                        },
                        vLineColor: function () {
                            return 'gray';
                        },
                    }
                })
            
                layout.push(data1);
            }

        }
    }

    var connexSpotMonitor = [
        { image: "v2/images/ConnexSpotMonitor.png", width: 620, height: 840, alignment: 'center'},
        {text: '', pageBreak: 'after'  },
        "\n",
        { text: "Connex Spot Monitor", style: 'header3', alignment: "left" },
        { image: pdfLanguage === 'ANG' ? "v2/images/ConnexSpotMonitor2.png" : "v2/images/ConnexSpotMonitor2-ES.JPG", width: 560, height: 430, alignment: 'center'},
        layout
    ]

    return connexSpotMonitor;
}

module.exports = {
    getConnexSpotMonitor: getConnexSpotMonitor,
}