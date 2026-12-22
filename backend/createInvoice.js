const PDFDocument = require("pdfkit");

const brown = "#3b2415";
const terracotta = "#96451f";
const line = "#e3d5c3";

// Where each column starts, and how wide it is
const columns = {
    name: { x: 50, width: 240 },
    qty: { x: 300, width: 50 },
    price: { x: 360, width: 85 },
    subtotal: { x: 455, width: 90 }
};

// Draw one row of the table, and return where the next row starts
const drawRow = (doc, y, [name, qty, price, subtotal]) => {
    const height = doc.heightOfString(name, { width: columns.name.width });

    doc.fillColor(brown);
    doc.text(name, columns.name.x, y, { width: columns.name.width });
    doc.text(qty, columns.qty.x, y, { width: columns.qty.width, align: "right" });
    doc.text(price, columns.price.x, y, { width: columns.price.width, align: "right" });
    doc.text(subtotal, columns.subtotal.x, y, { width: columns.subtotal.width, align: "right" });

    const bottom = y + height + 8;
    doc.moveTo(50, bottom).lineTo(545, bottom).strokeColor(line).stroke();
    return bottom + 8;
};

// Make the PDF and send it to the browser while it is being made
const createInvoice = (order, res) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    doc.pipe(res);

    // Title
    doc.font("Times-Bold").fontSize(26).fillColor(terracotta).text("Sahara Skincare", 50, 50);
    doc.font("Helvetica").fontSize(14).fillColor(brown).text("Invoice", 50, 84);

    // Order information
    const date = new Date(order.createdAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Africa/Cairo"
    });
    const { fullName, phone, address, city } = order.shippingAddress;

    doc.fontSize(11);
    doc.text(`Order number: ${order._id}`, 50, 120);
    doc.text(`Date: ${date}`);
    doc.text(`Status: ${order.status}`);
    doc.moveDown();
    doc.font("Helvetica-Bold").text("Deliver to");
    doc.font("Helvetica").text(fullName).text(phone).text(`${address}, ${city}`);

    // Table
    let y = doc.y + 24;
    doc.font("Helvetica-Bold");
    y = drawRow(doc, y, ["Product", "Qty", "Price", "Total"]);
    doc.font("Helvetica");

    order.items.forEach((item) => {
        // No space left on this page: start a new one
        if (y > 730) {
            doc.addPage();
            y = 50;
        }
        y = drawRow(doc, y, [
            item.name,
            String(item.qty),
            `${item.price} EGP`,
            `${item.price * item.qty} EGP`
        ]);
    });

    if (y > 730) {
        doc.addPage();
        y = 50;
    }

    // Total
    doc.font("Helvetica-Bold").fontSize(14).fillColor(terracotta);
    doc.text(`Total: ${order.total} EGP`, 50, y + 8, { width: 495, align: "right" });
    doc.font("Helvetica").fontSize(11).fillColor(brown);
    doc.text("Thank you for your order.", 50, doc.y + 16);

    doc.end();
};

module.exports = createInvoice;