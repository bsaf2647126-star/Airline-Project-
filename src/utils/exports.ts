import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Airline, BookingChannel, BookingRecord, CabinClass, Flight, PaymentMethod } from '../types';
import { formatPkr } from './pricing';

export function exportTicketPdf(booking: BookingRecord, airline?: Airline) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  // Navy header bar
  doc.setFillColor(16, 44, 78);
  doc.rect(0, 0, 595, 92, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('MERIDIAN SKY', 40, 44);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(214, 174, 104);
  doc.text('ELECTRONIC TICKET & BOOKING RECEIPT', 40, 64);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.text('BOOKING REFERENCE (PNR)', 415, 40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(booking.bookingReference, 415, 62);

  // Status summary
  doc.setTextColor(38, 55, 70);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Issued: ${new Date(booking.createdAt).toLocaleString('en-PK')}`, 40, 122);
  doc.text(`Status: ${booking.status}`, 250, 122);
  doc.text(`Payment Status: ${booking.paymentStatus}`, 415, 122);

  // Flight details table
  const flightRows = [
    [
      'Outbound',
      `${airline?.name || booking.outboundAirlineCode} (${booking.outboundFlightNumber})`,
      `${booking.origin} -> ${booking.destination}`,
      booking.departureDate,
      booking.cabinClass,
    ],
  ];
  if (booking.returnFlightNumber && booking.returnDate) {
    flightRows.push([
      'Return',
      `${booking.returnAirlineCode || booking.outboundAirlineCode} (${booking.returnFlightNumber})`,
      `${booking.destination} -> ${booking.origin}`,
      booking.returnDate,
      booking.cabinClass,
    ]);
  }

  autoTable(doc, {
    startY: 145,
    head: [['Sector', 'Airline & Flight', 'Route', 'Travel Date', 'Cabin']],
    body: flightRows,
    headStyles: { fillColor: [16, 44, 78], textColor: 255 },
    styles: { fontSize: 9.5, cellPadding: 8 },
  });

  // Passenger table
  const afterFlightsY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 220;
  autoTable(doc, {
    startY: afterFlightsY + 24,
    head: [['Passenger Name', 'Type', 'Passport / CNIC', 'Outbound Seat', 'Return Seat']],
    body: booking.passengers.map((p) => [
      `${p.firstName} ${p.lastName}`,
      p.passengerType,
      p.documentNumber,
      p.outboundSeat || 'Assigned at check-in',
      booking.tripType === 'round-trip' ? p.returnSeat || 'Pending' : '—',
    ]),
    headStyles: { fillColor: [37, 134, 199], textColor: 255 },
    styles: { fontSize: 9, cellPadding: 7 },
  });

  // Fare breakdown
  const afterPaxY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 340;
  autoTable(doc, {
    startY: afterPaxY + 24,
    head: [['Fare Component', 'Details', 'Amount (PKR)']],
    body: [
      ['Base Fare', `${booking.numberOfTickets} passenger(s) · ${booking.cabinClass}`, formatPkr(booking.baseFareTotalPkr)],
      ['Refundability Option', booking.refundability === 'refundable' ? 'Refundable' : 'Non-refundable', formatPkr(booking.refundableChargePkr)],
      ['Baggage Allowance', booking.baggageLabel, formatPkr(booking.baggageChargePkr)],
      ['Seat Selection', 'Assigned cabin seats', formatPkr(booking.seatChargePkr)],
      ['Eligible Subtotal', booking.bookingChannel, formatPkr(booking.eligibleSubtotalPkr)],
      ['Local Card Tax (10%)', booking.localCardTaxPkr > 0 ? booking.paymentMethod : 'Exempt payment method', formatPkr(booking.localCardTaxPkr)],
      ['Total Amount Paid', `${booking.paymentMethod}${booking.cardLast4 ? ` (•••• ${booking.cardLast4})` : ''}`, formatPkr(booking.totalAmountPkr)],
    ],
    headStyles: { fillColor: [16, 44, 78], textColor: 255 },
    styles: { fontSize: 9, cellPadding: 7 },
    columnStyles: { 2: { halign: 'right' } },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 580;
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Please carry a valid passport (6+ months validity) for international travel or CNIC for domestic sectors. Selected airline fare rules govern cancellations and changes.',
    40,
    Math.min(finalY + 34, 780),
    { maxWidth: 515 }
  );
  doc.text('Meridian Sky Support: support@meridiansky.pk · +92 21 111 637 434', 40, Math.min(finalY + 62, 805));

  doc.save(`MeridianSky-Ticket-${booking.bookingReference}.pdf`);
}

export function exportSalesExcel(bookings: BookingRecord[], airlines: Airline[]) {
  const airlineName = (code: string) => airlines.find((a) => a.code === code)?.name || code;

  const rows = bookings.map((b) => ({
    'Booking Reference': b.bookingReference,
    Date: b.createdAt.slice(0, 10),
    Airline: airlineName(b.outboundAirlineCode),
    'Flight Number': b.outboundFlightNumber,
    Origin: b.origin,
    Destination: b.destination,
    'Cabin Class': b.cabinClass,
    'Booking Channel': b.bookingChannel,
    'Payment Method': b.paymentMethod,
    'Payment Status': b.paymentStatus,
    'Number of Tickets': b.numberOfTickets,
    'Base Fare per Ticket (PKR)': b.baseFarePerTicketPkr,
    'Base Fare Total (PKR)': b.baseFareTotalPkr,
    'Add-ons (PKR)': b.refundableChargePkr + b.baggageChargePkr + b.seatChargePkr,
    'Local Card Tax (PKR)': b.localCardTaxPkr,
    'Gross Ticket Sales (PKR)': b.totalAmountPkr,
    Status: b.status,
  }));

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, 'Sales Report');

  // Airline summary sheet
  const summaryRows = airlines.map((a) => {
    const matched = bookings.filter((b) => b.outboundAirlineCode === a.code);
    return {
      Airline: a.name,
      Code: a.code,
      Bookings: matched.length,
      Tickets: matched.reduce((s, b) => s + b.numberOfTickets, 0),
      'Revenue (PKR)': matched.reduce((s, b) => s + b.totalAmountPkr, 0),
    };
  });
  const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Airline Summary');

  XLSX.writeFile(wb, `MeridianSky-Sales-Report-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function exportSalesPdf(bookings: BookingRecord[], airlines: Airline[]) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const airlineShort = (code: string) => airlines.find((a) => a.code === code)?.shortName || code;

  doc.setFillColor(16, 44, 78);
  doc.rect(0, 0, 842, 68, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('Meridian Sky — Sales & Revenue Report', 36, 36);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(214, 174, 104);
  doc.text(`Generated ${new Date().toLocaleString('en-PK')} · ${bookings.length} booking records`, 36, 54);

  autoTable(doc, {
    startY: 88,
    head: [['PNR', 'Airline', 'Flight', 'Route', 'Cabin', 'Channel', 'Payment', 'Tickets', 'Base/Ticket', 'Card Tax', 'Gross Sales']],
    body: bookings.map((b) => [
      b.bookingReference,
      airlineShort(b.outboundAirlineCode),
      b.outboundFlightNumber,
      `${b.origin}-${b.destination}`,
      b.cabinClass,
      b.bookingChannel,
      b.paymentMethod,
      String(b.numberOfTickets),
      b.baseFarePerTicketPkr.toLocaleString('en-PK'),
      b.localCardTaxPkr.toLocaleString('en-PK'),
      b.totalAmountPkr.toLocaleString('en-PK'),
    ]),
    headStyles: { fillColor: [16, 44, 78], textColor: 255 },
    styles: { fontSize: 8.5, cellPadding: 6 },
    columnStyles: { 7: { halign: 'right' }, 8: { halign: 'right' }, 9: { halign: 'right' }, 10: { halign: 'right' } },
  });

  doc.save(`MeridianSky-Sales-Report-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export async function parseDatasetFile(
  file: File,
  airlines: Airline[],
  existingFlights: Flight[]
): Promise<{ importedBookings: BookingRecord[]; importedFlights: Flight[]; count: number }> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);

  const importedBookings: BookingRecord[] = [];
  const importedFlights: Flight[] = [...existingFlights];

  const resolveAirlineCode = (raw: string) => {
    const val = raw.toLowerCase();
    const found = airlines.find(
      (a) =>
        a.code.toLowerCase() === val ||
        a.name.toLowerCase().includes(val) ||
        a.shortName.toLowerCase().includes(val)
    );
    return found?.code || 'EK';
  };

  jsonRows.forEach((row, index) => {
    const airlineRaw = String(row['Airline'] || row['airline'] || 'Emirates');
    const code = resolveAirlineCode(airlineRaw);
    const flightNo = String(row['Flight Number'] || row['Flight'] || `${code} ${500 + index}`).trim();
    const origin = String(row['Origin'] || 'KHI').slice(0, 3).toUpperCase();
    const destination = String(row['Destination'] || 'DXB').slice(0, 3).toUpperCase();
    const rawCabin = String(row['Cabin Class'] || 'Economy');
    const cabinClass: CabinClass =
      rawCabin.toLowerCase().includes('business')
        ? 'Business'
        : rawCabin.toLowerCase().includes('premium')
          ? 'Premium Economy'
          : 'Economy';
    const tickets = Math.max(1, Number(row['Number of Tickets'] || row['Tickets'] || 1));
    const baseFarePerTicket = Math.max(1000, Number(row['Base Fare per Ticket (PKR)'] || row['Base Fare'] || 65000));
    const grossSales = Math.max(baseFarePerTicket * tickets, Number(row['Gross Ticket Sales (PKR)'] || baseFarePerTicket * tickets));
    const rawChannel = String(row['Booking Channel'] || 'Website');
    const bookingChannel: BookingChannel = (['Website', 'Mobile App', 'Travel Agency', 'Airport Counter'].includes(rawChannel)
      ? rawChannel
      : 'Travel Agency') as BookingChannel;
    const rawPayment = String(row['Payment Method'] || 'Bank Transfer');
    const paymentMethod: PaymentMethod = (['Credit Card', 'Debit Card', 'Bank Transfer', 'Mobile Wallet', 'Cash'].includes(rawPayment)
      ? rawPayment
      : 'Bank Transfer') as PaymentMethod;

    const isCard = paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card';
    const baseTotal = baseFarePerTicket * tickets;
    const taxAmount = isCard ? Math.round(baseTotal * 0.1) : 0;

    importedBookings.push({
      id: `imp-${Date.now()}-${index}`,
      bookingReference: `IMP${String(1000 + index)}`,
      tripType: 'one-way',
      outboundFlightId: `fl-imp-${index}`,
      outboundFlightNumber: flightNo,
      outboundAirlineCode: code,
      origin,
      destination,
      departureDate: new Date().toISOString().slice(0, 10),
      cabinClass,
      refundability: 'non-refundable',
      baggageLabel: 'Included per airline tariff',
      bookingChannel,
      paymentMethod,
      paymentStatus: 'Successful',
      status: 'Confirmed',
      adults: tickets,
      children: 0,
      numberOfTickets: tickets,
      baseFarePerTicketPkr: baseFarePerTicket,
      baseFareTotalPkr: baseTotal,
      refundableChargePkr: 0,
      baggageChargePkr: 0,
      seatChargePkr: 0,
      eligibleSubtotalPkr: baseTotal,
      localCardTaxPkr: taxAmount,
      totalAmountPkr: grossSales || baseTotal + taxAmount,
      passengers: [
        {
          id: `pax-imp-${index}`,
          firstName: 'Imported',
          lastName: `Record ${index + 1}`,
          passengerType: String(row['Passenger Type'] || 'Adult').toLowerCase().includes('child') ? 'Child' : 'Adult',
          dateOfBirth: '1990-01-01',
          gender: 'Other',
          nationality: 'Pakistan',
          documentNumber: 'IMPORTED',
          email: 'records@meridiansky.pk',
          mobileNumber: '+92 300 0000000',
        },
      ],
      contactEmail: 'records@meridiansky.pk',
      contactPhone: '+92 300 0000000',
      createdAt: new Date().toISOString(),
    });
  });

  return { importedBookings, importedFlights, count: importedBookings.length };
}
