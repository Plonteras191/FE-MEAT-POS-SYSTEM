import React from "react";
import { CalendarIcon } from "lucide-react";

const DateFilter = ({ 
    dateFilterType, 
    onDateFilterTypeChange, 
    selectedDate, 
    onDateChange, 
    selectedMonth, 
    onMonthChange 
}) => {
    return (
        <div className="date-filter-container">
            <div className="date-filter-buttons">
                <button 
                    className={`date-filter-button ${dateFilterType === 'calendar' ? 'active' : ''}`}
                    onClick={() => onDateFilterTypeChange('calendar')}
                >
                    <CalendarIcon size={16} />
                    Calendar
                </button>
                <button 
                    className={`date-filter-button ${dateFilterType === 'month' ? 'active' : ''}`}
                    onClick={() => onDateFilterTypeChange('month')}
                >
                    <CalendarIcon size={16} />
                    Month
                </button>
            </div>
            
            {dateFilterType === 'calendar' && (
                <div className="calendar-picker">
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={onDateChange}
                        className="date-picker"
                    />
                </div>
            )}
            {dateFilterType === 'month' && (
                <div className="month-picker">
                    <input
                        type="month"
                        value={selectedMonth}
                        onChange={onMonthChange}
                        className="month-picker-input"
                    />
                </div>
            )}
        </div>
    );
};

export default DateFilter;
