# Approval Request System

This project is a simple approval request system developed for internal company use. Users can create product requests, track their status, and managers can manage approval processes.

## 🚀 Features

### User Features
- **Product Name**: Editable product name
- **Requested By**: Editable requester name
- **Categories**: Main category and sub category selection (from predefined list)
- **Prices**: Price input in TL, USD and EUR currencies
- **Company Name**: Editable company name
- **Status Selection**: Waiting approval, Need John's Approval, Need Zach's Approval
- **File Upload**: Price quote file attachment support

### Manager Features
- **Status Update**: Password-protected status change
- **Approval Options**: Approved by Onur, Approved by John, Approved by Zach
- **Admin Password**: `Atlas2025` (changeable)

### General Features
- **Filtering**: Filter by status and category
- **Weekly View**: View requests grouped by week
- **Responsive Design**: Mobile and desktop compatible
- **LocalStorage**: Data stored in browser
- **Modern UI**: Beautiful and user-friendly interface

## 📁 File Structure

```
approval-request-system/
├── index.html          # Main HTML file
├── styles.css          # CSS styles
├── script.js           # JavaScript functions
└── README.md           # This file
```

## 🛠️ Installation

1. Download files to your computer
2. Open `index.html` file in your web browser
3. System is ready to use!

## 📖 Usage

### Adding New Request
1. Fill out the form on the left panel
2. Mark required fields (*)
3. Click "Add Request" button

### File Upload
1. Click on the file upload area or drag files
2. Supported formats: PDF, DOC, DOCX, XLS, XLSX, JPG, JPEG, PNG
3. Files will be attached to the request

### Status Update
1. Click "Change Status" button on request card
2. Enter admin password (`Atlas2025`)
3. Select new status
4. Click "Update" button

### View Modes
- **All**: View all requests in a single list
- **Weekly**: View requests grouped by week

### Filtering
- Use filters in the top right to filter requests
- Filter by status and category

## 🔧 Customization

### Changing Admin Password
Change the `ADMIN_PASSWORD` variable in `script.js`:

```javascript
const ADMIN_PASSWORD = 'your-new-password';
```

### Changing Categories
Edit select options in `index.html` file.

### Color Theme
Edit CSS variables in `styles.css` file.

## 🎨 Design Features

- **Modern Gradient**: Purple-blue gradient background
- **Glassmorphism**: Glass effect cards
- **Responsive**: Compatible with all devices
- **Animations**: Smooth transitions and hover effects
- **Status Badges**: Colored status indicators
- **File Upload**: Drag & drop file upload area

## 📱 Responsive Design

- **Desktop**: Two-column layout
- **Tablet**: Single-column layout
- **Mobile**: Mobile-friendly forms and cards

## 🔒 Security

- Admin password stored client-side (should be server-side in production)
- LocalStorage used (data stored in browser)
- Input sanitization for XSS protection

## 🚀 Future Features

- [ ] User login system
- [ ] Server-side data storage
- [ ] Email notifications
- [ ] PDF export
- [ ] Advanced reporting
- [ ] Multi-language support

## 📞 Support

If you experience any issues or have feature requests, please contact us.

---

**Note**: This system is for demo purposes. Security measures should be increased for production use.
