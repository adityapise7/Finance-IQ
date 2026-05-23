import type { Transaction } from '../types';
import { rupeesToPaise } from './formatCurrency';
import { subMonths, format, setDate } from 'date-fns';

function dateStr(monthsAgo: number, day: number): string {
  return format(setDate(subMonths(new Date(), monthsAgo), day), 'yyyy-MM-dd');
}

export function generateSampleTransactions(userId: string): Omit<Transaction, 'id' | 'created_at'>[] {
  const txns: Omit<Transaction, 'id' | 'created_at'>[] = [];

  for (let m = 2; m >= 0; m--) {
    // Salary
    txns.push({
      user_id: userId,
      amount: rupeesToPaise(45000),
      type: 'income',
      category: 'Salary / Income',
      description: 'Monthly Salary Credit',
      date: dateStr(m, 1),
      payment_method: 'Net Banking',
      source: 'manual',
    });

    // Rent
    txns.push({
      user_id: userId,
      amount: rupeesToPaise(12000),
      type: 'expense',
      category: 'Rent & Housing',
      description: 'Monthly Rent Payment',
      date: dateStr(m, 5),
      payment_method: 'UPI',
      source: 'manual',
    });

    // Jio recharge
    txns.push({
      user_id: userId,
      amount: rupeesToPaise(239),
      type: 'expense',
      category: 'Utilities',
      description: 'Jio Mobile Recharge',
      date: dateStr(m, 3),
      payment_method: 'UPI',
      source: 'manual',
    });

    // Netflix
    txns.push({
      user_id: userId,
      amount: rupeesToPaise(649),
      type: 'expense',
      category: 'Entertainment',
      description: 'Netflix Subscription',
      date: dateStr(m, 7),
      payment_method: 'Card',
      source: 'manual',
    });

    // Swiggy orders
    const swiggyAmounts = [280, 420, 195, 350, 520, 310, 480, 220, 390, 450];
    const swiggyDays = [4, 6, 9, 11, 14, 16, 19, 22, 25, 27];
    swiggyAmounts.forEach((amt, i) => {
      txns.push({
        user_id: userId,
        amount: rupeesToPaise(amt),
        type: 'expense',
        category: 'Food & Dining',
        description: i % 2 === 0 ? 'Swiggy Food Order' : 'Zomato Food Order',
        date: dateStr(m, swiggyDays[i]),
        payment_method: 'UPI',
        source: 'manual',
      });
    });

    // Uber/Ola rides
    const rideAmounts = [120, 280, 95, 340, 180, 210, 150, 380];
    const rideDays = [2, 5, 8, 12, 15, 18, 21, 26];
    rideAmounts.forEach((amt, i) => {
      txns.push({
        user_id: userId,
        amount: rupeesToPaise(amt),
        type: 'expense',
        category: 'Transport',
        description: i % 2 === 0 ? 'Uber Ride' : 'Ola Cab',
        date: dateStr(m, rideDays[i]),
        payment_method: 'UPI',
        source: 'manual',
      });
    });

    // Amazon/Flipkart shopping
    const shopAmounts = [1299, 2499, 849, 3200];
    const shopDays = [8, 13, 20, 28];
    shopAmounts.forEach((amt, i) => {
      txns.push({
        user_id: userId,
        amount: rupeesToPaise(amt),
        type: 'expense',
        category: 'Shopping',
        description: i % 2 === 0 ? 'Amazon Order' : 'Flipkart Purchase',
        date: dateStr(m, shopDays[i]),
        payment_method: 'Card',
        source: 'manual',
      });
    });

    // Misc UPI transfers
    txns.push({
      user_id: userId,
      amount: rupeesToPaise(2000),
      type: 'expense',
      category: 'Transfers',
      description: 'UPI Transfer to friend',
      date: dateStr(m, 10),
      payment_method: 'UPI',
      source: 'manual',
    });

    // Health
    txns.push({
      user_id: userId,
      amount: rupeesToPaise(450),
      type: 'expense',
      category: 'Health',
      description: 'Apollo Pharmacy',
      date: dateStr(m, 17),
      payment_method: 'UPI',
      source: 'manual',
    });
  }

  return txns;
}
