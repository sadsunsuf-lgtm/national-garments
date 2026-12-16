// The client's real business details. Only put confirmed information here.
export const STORE_INFO = {
  name: 'National Garments',
  phone: '0304-2666020',
  phoneIntl: '+923042666020',
  whatsapp: '923042666020', // same number, used for wa.me links
  email: 'rafiamohsin204@gmail.com',
  bank: {
    // From the client's cheque book (confirmed by Sana, 16 Dec 2026).
    bankName: 'Meezan Bank',
    branch: 'F.B. Area Branch (0106), Karachi',
    accountTitle: 'MOHSIN',
    accountNumber: '0106 0105067912',
    iban: 'PK29 MEZN 0001 0601 0506 7912',
  },
}

// The bank transfer option only appears at checkout once the account
// title and account number (or IBAN) are filled in above.
export function isBankTransferReady() {
  const { accountTitle, accountNumber, iban } = STORE_INFO.bank
  return Boolean(accountTitle && (accountNumber || iban))
}
