import { Component, OnInit } from '@angular/core';

@Component( {
  selector: 'app-congratulation',
  templateUrl: './congratulation.page.html',
  styleUrls: ['./congratulation.page.scss'],
} )
export class CongratulationPage implements OnInit {

  constructor() { }
  userInfo: any;

  ngOnInit() {
    this.userInfo = JSON.parse( localStorage.getItem( 'userInfo' ) );
  }

}
