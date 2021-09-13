import { Component, OnInit } from '@angular/core';



import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';


import { ApiService } from '../services/api.service';
import { HelperService } from '../services/helper.service';

import { EventsService } from '../services/events.service';

@Component( {
  selector: 'app-user-account',
  templateUrl: './user-account.page.html',
  styleUrls: ['./user-account.page.scss'],
} )
export class UserAccountPage implements OnInit {

  constructor(
    public api: ApiService,
    private helperService: HelperService,
    public formBuilder: FormBuilder,
    private router: Router,
    public route: ActivatedRoute,
    private events: EventsService

  ) { }

  mobile: any;
  type: any;
  fullName: any;

  apiUrl = 'update-user-bank-info';
  validationsForm: FormGroup;
  validationMessages = this.helperService.validationMessage();

  loginErr = {
    errStatus: false,
    color: 'danger',
    msg: ''
  };




  ngOnInit() {
    this.load();
  }

  async load() {
    this.mobile = this.route.snapshot.paramMap.get( 'mobile' );
    this.type = this.route.snapshot.paramMap.get( 'type' );

    if ( !this.mobile ) {
      this.router.navigate( ['/login'] );
    }
    const userInfo: any = JSON.parse( localStorage.getItem( 'userInfo' ) );

    this.fullName = `${userInfo.first_name} ${userInfo.last_name}`;



    this.validationsForm = this.formBuilder.group( {
      account_number: new FormControl(
        '',
        Validators.compose( [
          Validators.required,
        ] )
      ),
      account_holder_name: new FormControl(
        '',
        Validators.compose( [
          Validators.required,
        ] )
      ),
      bank_name: new FormControl(
        '',
        Validators.compose( [
          Validators.required
        ] )
      ),
      ifsc_code: new FormControl(
        '',
        Validators.compose( [
          Validators.required
        ] )
      )
    } );



  }


  async onSubmit( values ) {

    console.log( values );

    values.mobile = this.mobile;


    await this.api.authApiPostData( this.apiUrl, values, true ).then(
      async ( res: any ) => {
        if ( res.status ) {
          return this.router.navigate( [`/congratulations`] );
        } else {
          alert( res.status );
          this.loginErr.errStatus = true;
          this.loginErr.msg = res.msg;

          setTimeout( () => {
            this.loginErr.errStatus = false;
          }, 10000 );
        }
      },
      err => {

        console.log( 'err', err );
        if ( err.status === 401 ) {
          alert( err.error.message );
          localStorage.clear();
          this.router.navigate( ['/login'] );
        } else {
          alert( 'ngOnInit:=>' + JSON.stringify( err ) );
        }

      } );

  }


  setData( data ) {
    localStorage.setItem( 'userInfo', JSON.stringify( data ) );
    this.events.publishSomeData( data );
  }
}
