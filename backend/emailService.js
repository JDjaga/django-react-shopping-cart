import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

const sesClient = new SESClient({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
  }
});

export async function sendOrderConfirmation(email, orderId, items, total) {
  try {
    const itemList = items.map(item => `${item.productName} (Qty: ${item.quantity}) - $${(item.price * item.quantity).toFixed(2)}`).join('\n');
    const params = {
      Destination: {
        ToAddresses: [email]
      },
      Message: {
        Body: {
          Html: {
            Charset: "UTF-8",
            Data: `<h1>Thank You for Your Order!</h1>
                   <p>Your order #${orderId} has been confirmed.</p>
                   <h3>Order Details:</h3>
                   <pre>${itemList}</pre>
                   <p><strong>Total: $${total.toFixed(2)}</strong></p>`
          },
          Text: {
            Charset: "UTF-8",
            Data: `Thank You for Your Order!\n\nYour order #${orderId} has been confirmed.\n\nOrder Details:\n${itemList}\n\nTotal: $${total.toFixed(2)}`
          }
        },
        Subject: {
          Charset: "UTF-8",
          Data: "Your Order Confirmation - SimpleCart"
        }
      },
      Source: process.env.AWS_SES_FROM_EMAIL || 'noreply@simplecart.com'
    };

    const command = new SendEmailCommand(params);
    await sesClient.send(command);
    console.log('Order confirmation email sent to:', email);
  } catch (error) {
    console.error('Failed to send email:', error);
  }
}

export async function sendWelcomeEmail(email, name) {
  try {
    const params = {
      Destination: {
        ToAddresses: [email]
      },
      Message: {
        Body: {
          Html: {
            Charset: "UTF-8",
            Data: `<h1>Welcome to SimpleCart, ${name}!</h1>
                   <p>Thank you for signing up. Start shopping our amazing products!</p>`
          },
          Text: {
            Charset: "UTF-8",
            Data: `Welcome to SimpleCart, ${name}!\n\nThank you for signing up. Start shopping our amazing products!`
          }
        },
        Subject: {
          Charset: "UTF-8",
          Data: "Welcome to SimpleCart!"
        }
      },
      Source: process.env.AWS_SES_FROM_EMAIL || 'noreply@simplecart.com'
    };

    const command = new SendEmailCommand(params);
    await sesClient.send(command);
    console.log('Welcome email sent to:', email);
  } catch (error) {
    console.error('Failed to send email:', error);
  }
}
