import React from "react";
import { Calendar, CalendarDays } from "lucide-react";

const DateFilter = ({ 
    dateFilterType, 
    onDateFilterTypeChange, 
    selectedDate, 
    onDateChange, 
    selectedMonth, 
    onMonthChange 
}) => {
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-linear-to-br from-blue-100 to-indigo-100 rounded-lg">
                    <Calendar className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-gray-900">Date Range</h3>
                    <p className="text-sm text-gray-600">Select your reporting period</p>
                </div>
            </div>
            
            <div className="space-y-4">
                {/* Date Filter Type Selector */}
                <div className="flex space-x-2 p-1 bg-gray-100 rounded-lg">
                    <button 
                        className={`
                            flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-md font-medium transition-all duration-200
                            ${dateFilterType === 'calendar' 
                                ? 'bg-white text-blue-600 shadow-sm' 
                                : 'text-gray-600 hover:text-blue-600'
                            }
                        `}
                        onClick={() => onDateFilterTypeChange('calendar')}
                    >
                        <Calendar className="w-4 h-4" />
                        <span>Single Day</span>
                    </button>
                    <button 
                        className={`
                            flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-md font-medium transition-all duration-200
                            ${dateFilterType === 'month' 
                                ? 'bg-white text-blue-600 shadow-sm' 
                                : 'text-gray-600 hover:text-blue-600'
                            }
                        `}
                        onClick={() => onDateFilterTypeChange('month')}
                    >
                        <CalendarDays className="w-4 h-4" />
                        <span>Full Month</span>
                    </button>
                </div>
                
                {/* Date Input */}
                {dateFilterType === 'calendar' && (
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                            Select Date
                        </label>
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={onDateChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900 font-medium"
                        />
                    </div>
                )}
                
                {dateFilterType === 'month' && (
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                            Select Month
                        </label>
                        <input
                            type="month"
                            value={selectedMonth}
                            onChange={onMonthChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white text-gray-900 font-medium"
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default DateFilter;
