// configuracion general de la tienda
export const store = {
  name: 'Cartgo',
  tagline: 'Tecnología, hogar, moda y más con despacho a todo Chile',
  email: 'hola@cartgo.test',
  phone: '+56 9 1234 5678',
  currencySymbol: '$',
  locale: 'es-CL',
  shippingCost: 3990,
  freeShippingFrom: 49990,
  taxRate: 0.19,
  taxLabel: 'IVA',
  installments: 6,
  perPage: 12,
};

export const orderStatuses: Record<string, string> = {
  pending: 'Pendiente',
  paid: 'Pagado',
  shipped: 'Enviado',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
};

export const paymentMethods: Record<string, { label: string; help: string }> = {
  transfer: { label: 'Transferencia bancaria', help: 'Te enviaremos los datos bancarios al confirmar el pedido.' },
  cod: { label: 'Pago contra entrega', help: 'Paga en efectivo o con tarjeta al recibir tu pedido.' },
  store: { label: 'Retiro y pago en tienda', help: 'Retira sin costo en nuestra tienda y paga allí.' },
};
