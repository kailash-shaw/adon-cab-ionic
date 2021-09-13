import { Injectable } from '@angular/core';
import { ToastController, AlertController } from '@ionic/angular';
import dateFormat from 'date-and-time';
@Injectable( {
  providedIn: 'root'
} )
export class HelperService {
  constructor(
    private toastCtrl: ToastController,
    public alertCtrl: AlertController
  ) { }

  /***:- print validation message -:****/
  validationMessage() {
    return {
      /***:- add inspection validation-:***/
      account_number: [
        { type: 'required', message: 'Please enter the account number.' }
      ],
      account_holder_name: [
        { type: 'required', message: 'Please enter the account holder name.' }
      ],
      bank_name: [
        { type: 'required', message: 'please enter the bank name.' }
      ],
      ifsc_code: [
        { type: 'required', message: 'Please enter the ifsc code.' }
      ],
      address: [
        { type: 'required', message: 'Please enter the address.' }
      ],
      phone: [
        { type: 'required', message: 'The Phone number is required.' }
      ],
      otp1: [
        { type: 'required', message: 'The OTP is required.' }
      ],
      mobile: [
        { type: 'required', message: 'The Phone number is required.' },
        {
          type: 'minlength',
          message: 'The phone number must be numbers only.'
        },
        {
          type: 'maxlength',
          message: 'The phone number must be 10 digit long.'
        },
        {
          type: 'pattern',
          message: 'The phone number must be numbers only.'
        }
      ],
      district: [
        { type: 'required', message: 'The district is required.' },
      ],
      license_no: [
        { type: 'required', message: 'The license number is required.' },
      ],
      pincode: [
        { type: 'required', message: 'The pincode number is required.' },
        {
          type: 'minlength',
          message: 'The pincode number must be numbers only.'
        },
        {
          type: 'maxlength',
          message: 'The pincode number must be 6 digit long.'
        },
        {
          type: 'pattern',
          message: 'The pincode number must be numbers only.'
        }
      ],
      first_name: [
        { type: 'required', message: 'Please enter the first name.' },
        {
          type: 'pattern',
          message: 'The first name should be alphabet only.'
        }
      ],
      last_name: [
        { type: 'required', message: 'Please enter the last name.' },
        {
          type: 'pattern',
          message: 'The last name should be alphabet only.'
        }
      ],
      password: [
        { type: 'required', message: 'The password is required.' },
        {
          type: 'minlength',
          message: 'The password should be minimum 4 digit long.'
        },
        {
          type: 'maxlength',
          message: 'The password should be at least 4 digit long.'
        },
        {
          type: 'pattern',
          message: 'Please enter only number value.'
        }
      ],
      cpassword: [
        { type: 'required', message: 'The confirm password  is required.' },
        {
          type: 'minlength',
          message: 'The confirm password  should be minimum 4 digit long.'
        },
        {
          type: 'maxlength',
          message: 'The confirm password should be at least 4 digit long.'
        },
        {
          type: 'pattern',
          message: 'Please enter only number value.'
        },
        {
          type: 'mustMatch',
          message: 'The confirm password not match.'
        }
      ],
      vehicle_number: [
        { type: 'required', message: 'Please enter the number of  vehicle.' }
      ],
      assignedFor: [{ type: 'required', message: 'Assign for is required.' }],
      selectDate: [{ type: 'required', message: 'Date is required.' }],
      selectTime: [{ type: 'required', message: 'Time is required.' }],

      /***:-login validation-:***/
      username: [
        { type: 'required', message: 'User name is required.' },
        { type: 'pattern', message: 'Please enter a valid user name.' }
      ]
    };
  }

  /***:- Print Full date time -:****/
  changeDateFormat( date= new Date(), format= 'YYYY-MM-DD HH:mm:ss' ) {
    if ( date ) {
      date = dateFormat.format( date, format );
    }
    return date;
  }

  /***:- Show the error message -:****/
  async showErrorToast( data: any, colors= 'danger' ) {
    const toast = await this.toastCtrl.create( {
      message: data,
      duration: 4000,
      position: 'top',
      color: colors
    } );

    toast.present();
  }
  /***:- Show the error message -:****/
  async removeHtmlTag( result: any ) {
    const resultEdited = result
      .replace( /&amp;/g, '&' )
      .replace( /&lt;/g, '<' )
      .replace( /&gt;/g, '>' )
      .replace( /&quot;/g, '\'' )
      .replace( /&nbsp;/g, '\'' )
      .replace( /<p>/g, '' )
      .replace( /<&sol;p>/g, '' );

    return resultEdited;
  }

  /***:- Set alert massage -:***/
  async alert( msg: any ) {
    const alert = await this.alertCtrl.create( {
      // header: 'Validation select',
      header: msg,
      buttons: [
        {
          text: 'Ok',
          handler: async data => {
          }
        }
      ],
      backdropDismiss: false
    } );
    alert.present();
  }
}
