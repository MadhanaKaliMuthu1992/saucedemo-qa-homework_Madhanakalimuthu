export interface CheckoutInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export const defaultCheckoutInfo: CheckoutInfo = {
  firstName: 'Jane',
  lastName: 'Doe',
  postalCode: '1000',
};
