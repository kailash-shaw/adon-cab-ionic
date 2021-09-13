import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MenuController } from '@ionic/angular';

import { ApiService } from '../services/api.service';
import { HelperService } from '../services/helper.service';
import { EventsService } from '../services/events.service';



@Component( {
    selector: 'app-phone-verify',
    templateUrl: './phone-verify.page.html',
    styleUrls: ['./phone-verify.page.scss'],
} )
export class PhoneVerifyPage implements OnInit {

    OTP = '';
    userInfo: any;
    res: any;
    keepLogin = true;
    loginErr = {
        errStatus: false,
        color: 'danger',
        msg: ''
    };
    mobile: any;
    otp: any = '';

    constructor(
        private menuCtrl: MenuController,
        public api: ApiService,
        private helperService: HelperService,
        public formBuilder: FormBuilder,
        private router: Router,
        public route: ActivatedRoute,
        private events: EventsService
    ) {
        /*this.route.queryParams.subscribe( params => {
          if ( this.router.getCurrentNavigation().extras.state ) {
            this.userData=this.router.getCurrentNavigation().extras.state;
          }
        } );*/
    }

    apiUrl = 'otp-verify';
    resendOtpUrl = 'resend-otp';
    validationsForm: FormGroup;
    validationMessages = this.helperService.validationMessage();




    async ngOnInit() {

        if ( localStorage.getItem( 'userInfo' ) ) {
            this.router.navigate( ['/task-list'] );
        }
        // this.userInfo=JSON.parse( localStorage.getItem( 'userInfo' ) );
        await this.load();
    }


    async load() {


        this.mobile = this.route.snapshot.paramMap.get( 'mobile' );
        this.otp = this.route.snapshot.paramMap.get( 'otp' );
        this.validationsForm = this.formBuilder.group( {
            otp1: new FormControl(
                '',
                Validators.compose( [
                    Validators.minLength( 8 ),
                    Validators.maxLength( 8 ),
                    Validators.required,
                    Validators.pattern( '^(0|[1-9][0-9]*)$' )
                ] )
            ),
            // otp2: new FormControl(
            //   '',
            //   Validators.compose( [
            //     Validators.minLength( 1 ),
            //     Validators.maxLength( 1 ),
            //     Validators.required,
            //     Validators.pattern( '^(0|[1-9][0-9]*)$' )
            //   ] )
            // ),
            // otp3: new FormControl(
            //   '',
            //   Validators.compose( [
            //     Validators.minLength( 1 ),
            //     Validators.maxLength( 1 ),
            //     Validators.required,
            //     Validators.pattern( '^(0|[1-9][0-9]*)$' )
            //   ] )
            // ),
            // otp4: new FormControl(
            //   '',
            //   Validators.compose( [
            //     Validators.minLength( 1 ),
            //     Validators.maxLength( 1 ),
            //     Validators.required,
            //     Validators.pattern( '^(0|[1-9][0-9]*)$' )
            //   ] )
            // )
        } );

        // this.validationsForm.setValue( { otp1: this.otp } );



        if ( !this.mobile ) {
            this.router.navigate( ['/login'] );
        }
        setTimeout( () => {
            this.validationsForm.get( 'otp1' ).patchValue( this.otp );
        }, 3000 );
    }
    async onSubmit( values ) {

        console.log( values );

        const postData: any = {

        };
        if ( this.mobile ) {
            postData.mobile = this.mobile;
        } else {
            this.router.navigate( ['/login'] );
        }

        if ( values ) {
            const otp = `${values.otp1}`;
            postData.password = otp;
        }

        await this.api.postApiData( this.apiUrl, postData, true ).then(
            async ( res: any ) => {
                if ( res.status ) {

                    const user = await res.user;

                    localStorage.setItem( 'authMenu', 'authenticated' );

                    localStorage.setItem( 'userInfo', JSON.stringify( user ) );
                    localStorage.setItem( 'user_id', user.id );
                    localStorage.setItem( 'token', res.token );

                    this.setData( user );
                    if ( res.vehicle_count === 0 ) {
                        this.router.navigate( [`/vehicles/${user.phone}`] );

                    } else {

                        this.router.navigate( ['/task-list'] );
                    }
                } else {
                    alert( res.message );
                    this.loginErr.errStatus = true;
                    this.loginErr.color = 'danger';
                    this.loginErr.msg = 'This OTP is not valid.';

                    setTimeout( () => {
                        this.loginErr.errStatus = false;
                    }, 5000 );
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

                // alert( 'onSubmit:=>' + JSON.stringify( err ) )

            } );

    }


    /***:- resnd otp -:***/
    async resendOTP() {

        const postData: any = {};
        if ( this.mobile ) {
            postData.mobile = this.mobile;
        } else {
            this.router.navigate( ['/login'] );
        }



        console.log( postData );

        await this.api.postApiData( this.resendOtpUrl, postData, true ).then(
            async ( res: any ) => {
                console.log( 'res', res );
                if ( res.status ) {
                    this.loginErr.errStatus = true;
                    this.loginErr.color = 'success';
                    this.loginErr.msg = 'The OTP send successfully.';
                } else {
                    alert( res.message );
                    this.loginErr.errStatus = true;
                    this.loginErr.color = 'danger';
                    this.loginErr.msg = 'This OTp is not valid. Please try to resend OTP again.';

                    setTimeout( () => {
                        this.loginErr.errStatus = false;
                    }, 5000 );
                }
            },
            err => {
                console.log( 'err', err );
                if ( err.status === 401 ) {
                    alert( err.error.message );
                    localStorage.clear();
                    this.router.navigate( ['/login'] );
                } else {
                    alert( 'onSubmit:=>' + JSON.stringify( err ) );
                }
            }



        );

    }

    ionViewWillEnter() {
        // this.menuCtrl.enable( false, 'authenticated' );
    }
    ngOnDestroy() {
        // this.menuCtrl.enable( true );
        /***:- Menu activator -:***/
        const auth = localStorage.getItem( 'authMenu' );
        if ( auth === 'authenticated' ) {
            this.menuCtrl.enable( true, 'authenticated' );
        } else {
            this.menuCtrl.enable( true, 'unauthenticated' );
        }

        this.menuCtrl.swipeGesture( true );
    }


    setData( data ) {
        localStorage.setItem( 'userInfo', JSON.stringify( data ) );
        this.events.publishSomeData( data );
    }
}
