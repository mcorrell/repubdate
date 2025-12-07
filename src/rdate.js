import { timeDay } from 'd3-time';
import { roman, months, days, dayNames } from './dayData.js';

var rdate = {};

rdate.startDate = new Date("1792-09-22");

rdate.toRoman = function(decimal){
  var place,i,s = "";
  if(decimal<0){
    decimal*=-1;
    s+="-";
  }
  for(place in roman){
    while(decimal>=roman[place]){
      s+=place;
      decimal-=roman[place];
    }
  }
  return s;
};

rdate.isLeapYear = function(year){
  if(year%4!=0){
    return false;
  }
  else if(year%100!=0){
    return true;
  }
  else if(year%400!=0){
    return false;
  }
  else{
    return true;
  }
}

rdate.getYear = function(date){
  var year = date.getFullYear();
  var ryear = year-rdate.startDate.getFullYear();

  if(date.getMonth() > 8){
    ryear++;
  }

  else if(date.getMonth()==8){
    var first = rdate.getFirstDay(ryear+1);
    if(date.getDate()>=first.getDate()){
      ryear++;
    }
  }

  if(ryear<=0){
    ryear--;
  }

  return ryear;
};

rdate.getMonth = function(date){
  var daysElapsed = timeDay.count(rdate.getFirstDay(rdate.getYear(date)),date);
  var month = Math.floor(daysElapsed/30) + 1;
  return month<=12 ? month : 0;
};

rdate.getMonthName = function(date,mode){
  var monthString = "";
  switch(mode){

    case "short":
      monthString = months[rdate.getMonth(date)].sname;
    break;

    case "english":
      monthString = months[rdate.getMonth(date)].ename;
    break;

    case "standard":
    default:
      monthString = months[rdate.getMonth(date)].name;
    break;
  }
  return monthString;
}

rdate.getFirstDay = function(year){
    var firstDay = 22;
    if(year<0){
      year++;
    }
  // Use the equinox method for extant years of the calendar,
  // Romme method to extrapolate to future years.
    if(year>=1 && year<=14){
      switch(year){
        case 4:
        case 8:
        case 9:
        case 10:
        case 11:
        case 13:
        case 14:
          firstDay = 23;
        break;

        case 12:
          firstDay = 24;
        break;

        default:
        break;
      }

    }
    else if(rdate.isLeapYear(year)){
      firstDay = 23;
    }
    return new Date((year+rdate.startDate.getFullYear()-1)+"-09-"+(firstDay+1));
}

rdate.getDay = function(date){
  var daysElapsed = timeDay.count(rdate.getFirstDay(rdate.getYear(date)),date);
  return (daysElapsed%30)+1;
};

rdate.getDayName = function(date,mode){
  var day = rdate.getDay(date);
  return days[(day-1)%10].name;
};

rdate.getCelebrant = function(date,mode){
  var month = rdate.getMonth(date);
  var day = rdate.getDay(date);
  var celebrantString = "";
  switch(mode){

    case "english":
      celebrantString = dayNames[month][day-1].ename;
    break;

    default:
    case "standard":
      celebrantString = dayNames[month][day-1].name;
    break;

  }
  return celebrantString;
};

rdate.getString = function(date,mode){
  var dateString = "";
  switch(mode){
    case "short":
      dateString = rdate.getDay(date) + " " + rdate.getMonthName(date,"short") +
      ", " + rdate.toRoman(rdate.getYear(date));
    break;

    case "verbose":
      if(rdate.getMonth(date)==0){
        dateString = rdate.getCelebrant(date) + ", année de la République " +
        rdate.toRoman(rdate.getYear(date));
      }
      else{
        dateString = rdate.getDayName(date) + " " + rdate.getDay(date)
        + " " + rdate.getMonthName(date) + ", année de la République "+
        rdate.toRoman(rdate.getYear(date)) + ", le jour du " +
        rdate.getCelebrant(date);
      }
    break;

    case "english":
      if(rdate.getMonth(date)==0){
        dateString = rdate.getCelebrant(date,"english") + ", year of the Republic " +
        rdate.toRoman(rdate.getYear(date));
      }
      else{
        dateString = rdate.getDayName(date) + " " + rdate.getDay(date)
        + " " + rdate.getMonthName(date) + ", year of the Republic "+
        rdate.toRoman(rdate.getYear(date)) + ", the day of " +
        rdate.getCelebrant(date,"english");
      }
    break;

    case "numeric":
      if(rdate.getMonth(date)==0){
        dateString = rdate.getDay(date) + "/13/" +
        rdate.getYear(date);
      }
      else{
        dateString = rdate.getDay(date) + "/" + rdate.getMonth(date) + "/" +
        rdate.getYear(date);
      }
    break;

    default:
    case "standard":
      dateString = rdate.getDay(date) + " " + rdate.getMonthName(date) + ", an " +
      rdate.toRoman(rdate.getYear(date));
    break;
  }

  return dateString;
};

rdate.getObject = function(date){
  var obj = {};
  var day = rdate.getDay(date);
  var month = rdate.getMonth(date);
  var year = rdate.getYear(date);
  obj.month = Object.assign({},months[month]);
  obj.month.number = month;
  obj.day = Object.assign({},dayNames[month][(day-1)]);
  obj.day.dname = days[(day-1)%10].name;
  obj.day.number = day;
  obj.year = { number: year, roman:rdate.toRoman(year)};
  return obj;
}

Date.prototype.toRevolutionaryString = function(mode){
  return rdate.getString(this,mode);
}

Date.prototype.toRevolutionaryObject = function(){
  return rdate.getObject(this);
}

export default rdate;
