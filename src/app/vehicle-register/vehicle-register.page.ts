import { Component, OnInit } from '@angular/core';



import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';


import { ApiService } from '../services/api.service';
import { HelperService } from '../services/helper.service';

import { EventsService } from '../services/events.service';

@Component( {
  selector: 'app-vehicle-register',
  templateUrl: './vehicle-register.page.html',
  styleUrls: ['./vehicle-register.page.scss'],
} )
export class VehicleRegisterPage implements OnInit {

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


  apiUrl = 'update-user-info-vehicle';
  validationsForm: FormGroup;
  validationMessages = this.helperService.validationMessage();

  loginErr = {
    errStatus: false,
    color: 'danger',
    msg: ''
  };

  vehicleNo = 1;
  disabled = false;
  licenseReq = [];
  ngOnInit() {
    this.load();
  }

  async load() {
    this.mobile = this.route.snapshot.paramMap.get( 'mobile' );
    this.type = this.route.snapshot.paramMap.get( 'type' );

    if ( this.type === 'auto' || this.type === 'taxi' ) {
      this.disabled = true;
      this.licenseReq = [
        Validators.required
      ];
    }
    if ( !this.mobile ) {
      this.router.navigate( ['/login'] );
    }



    this.validationsForm = this.formBuilder.group( {
      first_name: new FormControl(
        '',
        Validators.compose( [
          Validators.required,
          Validators.pattern( '^[a-zA-Z \-\']+' )
        ] )
      ),
      last_name: new FormControl(
        '',
        Validators.compose( [
          Validators.required,
          Validators.pattern( '^[a-zA-Z \-\']+' )
        ] )
      ),
      address: new FormControl(
        '',
        Validators.compose( [
          Validators.required
        ] )
      ),
      license_no: new FormControl(
        '',
        Validators.compose( this.licenseReq )
      ),
      vehicle_number: new FormControl(
        this.vehicleNo,
        Validators.compose( [
          Validators.minLength( 1 ),
          Validators.required
        ] )
      ),
      district: new FormControl(
        'Kolkata',
        Validators.compose( [
          Validators.required
        ] )
      ),
      pincode: new FormControl(
        '',
        Validators.compose( [
          Validators.minLength( 6 ),
          Validators.maxLength( 6 ),
          Validators.required
          // Validators.pattern('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])[a-zA-Z0-9]+$')
        ] )
      )
    } );



  }


  async onSubmit( values ) {

    console.log( values );

    values.mobile = this.mobile;
    values.vehicle_type = this.type;

    // const token = localStorage.getItem( 'token' );

    await this.api.authApiPostData( this.apiUrl, values, true ).then(
      async ( res: any ) => {
        if ( res.status ) {
          const user = await res.user;
          localStorage.setItem( 'userInfo', JSON.stringify( user ) );
          this.setData( user );

          return this.router.navigate( [`/user-account/${this.type}/${this.mobile}`] );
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
