const nodemailer = require("nodemailer");
const User = require("./models/User");

// Show characters like < as normal text in the email
const escapeHtml = (text) =>
    String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

// Write the email
const createHtml = (order, name) => {
    const rows = order.items
        .map(
            (item) => `
            <tr>
                <td style="padding: 8px 0;">${escapeHtml(item.name)} × ${item.qty}</td>
                <td style="padding: 8px 0; text-align: right;">${item.price * item.qty} EGP</td>
            </tr>`
        )
        .join("");
    const { address, city } = order.shippingAddress;

    return `
        <div style="max-width: 560px; margin: 0 auto; font-family: Arial, sans-serif; color: #3b2415;">
            <h1 style="color: #96451f;">Sahara Skincare</h1>
            <p>Hello ${escapeHtml(name)},</p>
            <p>Thank you for your order. We have received it and will prepare it soon.</p>
            <p>Order number: ${order._id}</p>
            <table style="width: 100%; border-collapse: collapse;">
                ${rows}
                <tr>
                    <td style="padding: 12px 0; border-top: 1px solid #e3d5c3;"><strong>Total</strong></td>
                    <td style="padding: 12px 0; border-top: 1px solid #e3d5c3; text-align: right;">
                        <strong>${order.total} EGP</strong>
                    </td>
                </tr>
            </table>
            <p>We will deliver to ${escapeHtml(address)}, ${escapeHtml(city)}. You pay when it arrives.</p>
        </div>`;
};

// Send the confirmation. If it fails, the order is still saved
const sendOrderEmail = async (order) => {
    try {
        const user = await User.findById(order.user);
        if (!user) return;

        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT),
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });

        const info = await transporter.sendMail({
            from: '"Sahara Skincare" <orders@saharaskincare.example>',
            to: user.email,
            subject: "We received your order",
            text: `Hello ${user.name}, thank you for your order ${order._id}. Total: ${order.total} EGP.`,
            html: createHtml(order, user.name)
        });

        console.log("Order email sent to the test inbox");
        const previewUrl = nodemailer.getTestMessageUrl(info);
        if (previewUrl) console.log("See the email:", previewUrl);
    } catch (error) {
        console.error("Could not send the order email:", error.message);
    }
};

module.exports = sendOrderEmail;